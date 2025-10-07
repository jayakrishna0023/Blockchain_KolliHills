"""
Supabase Service for KOLLIHILLS
Handles database operations and file storage
"""

import os
import io
import asyncio
from typing import Dict, List, Optional, Any
from datetime import datetime
from supabase import create_client, Client
from storage3.utils import StorageException
import hashlib
import json
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SupabaseService:
    def __init__(self, supabase_url: str, supabase_key: str):
        """Initialize Supabase client"""
        self.supabase_url = supabase_url
        self.supabase_key = supabase_key
        self.supabase: Client = create_client(supabase_url, supabase_key)
        self.qr_bucket = "qr-codes"
        
        # Initialize storage bucket for QR codes
        self._init_storage()
    
    def _init_storage(self):
        """Initialize storage buckets"""
        try:
            # Create QR codes bucket if it doesn't exist
            buckets_response = self.supabase.storage.list_buckets()
            bucket_names = [bucket.name for bucket in buckets_response]
            
            if self.qr_bucket not in bucket_names:
                result = self.supabase.storage.create_bucket(
                    self.qr_bucket,
                    {"public": True}
                )
                logger.info(f"Created storage bucket: {self.qr_bucket}")
            else:
                logger.info(f"Storage bucket exists: {self.qr_bucket}")
                
        except Exception as e:
            logger.error(f"Storage initialization error: {e}")
            # Continue without failing, bucket might already exist
    
    # === Database Operations ===
    
    async def create_product(self, product_data: Dict) -> Dict:
        """Create a new product in Supabase"""
        try:
            result = self.supabase.table('products').insert(product_data).execute()
            
            if result.data:
                logger.info(f"Product created: {product_data.get('batch_id')}")
                return result.data[0]
            else:
                raise Exception("Failed to create product")
                
        except Exception as e:
            logger.error(f"Error creating product: {e}")
            raise e
    
    async def get_product(self, batch_id: str) -> Optional[Dict]:
        """Get product by batch ID"""
        try:
            result = self.supabase.table('products').select("*").eq('batch_id', batch_id).execute()
            
            if result.data:
                return result.data[0]
            return None
            
        except Exception as e:
            logger.error(f"Error getting product: {e}")
            return None
    
    async def get_products(self, limit: int = 100, offset: int = 0) -> List[Dict]:
        """Get all products with pagination"""
        try:
            result = self.supabase.table('products').select("*").range(offset, offset + limit - 1).execute()
            return result.data or []
            
        except Exception as e:
            logger.error(f"Error getting products: {e}")
            return []
    
    async def update_product(self, batch_id: str, update_data: Dict) -> Dict:
        """Update product data"""
        try:
            result = self.supabase.table('products').update(update_data).eq('batch_id', batch_id).execute()
            
            if result.data:
                return result.data[0]
            else:
                raise Exception("Failed to update product")
                
        except Exception as e:
            logger.error(f"Error updating product: {e}")
            raise e
    
    async def get_product_by_vechain_block(self, block_id: str) -> Optional[Dict]:
        """Get product by VeChain block ID"""
        try:
            result = self.supabase.table('products').select("*").eq('vechain_block_id', block_id).execute()
            
            if result.data:
                return result.data[0]
            return None
            
        except Exception as e:
            logger.error(f"Error getting product by VeChain block: {e}")
            return None
    
    # === Blockchain Transaction Operations ===
    
    async def create_blockchain_transaction(self, tx_data: Dict) -> Dict:
        """Store blockchain transaction"""
        try:
            result = self.supabase.table('blockchain_transactions').insert(tx_data).execute()
            
            if result.data:
                return result.data[0]
            else:
                raise Exception("Failed to create blockchain transaction")
                
        except Exception as e:
            logger.error(f"Error creating blockchain transaction: {e}")
            raise e
    
    async def get_blockchain_transactions(self, batch_id: str) -> List[Dict]:
        """Get blockchain transactions for a product"""
        try:
            result = self.supabase.table('blockchain_transactions').select("*").eq('batch_id', batch_id).execute()
            return result.data or []
            
        except Exception as e:
            logger.error(f"Error getting blockchain transactions: {e}")
            return []
    
    # === QR Code Storage Operations ===
    
    async def upload_qr_code(self, batch_id: str, qr_image_buffer: io.BytesIO, metadata: Dict = None) -> str:
        """Upload QR code image to Supabase Storage"""
        try:
            # Create file path
            file_path = f"qr-codes/{batch_id}.png"
            
            # Reset buffer position
            qr_image_buffer.seek(0)
            
            # Upload to Supabase Storage
            result = self.supabase.storage.from_(self.qr_bucket).upload(
                file_path,
                qr_image_buffer.read(),
                {"content-type": "image/png"}
            )
            
            if result:
                # Get public URL
                public_url = self.supabase.storage.from_(self.qr_bucket).get_public_url(file_path)
                
                # Store metadata if provided
                if metadata:
                    await self.store_qr_metadata(batch_id, metadata, public_url)
                
                logger.info(f"QR code uploaded: {batch_id}")
                return public_url
            else:
                raise Exception("Failed to upload QR code")
                
        except StorageException as e:
            if "already exists" in str(e):
                # File exists, return existing URL
                public_url = self.supabase.storage.from_(self.qr_bucket).get_public_url(f"qr-codes/{batch_id}.png")
                logger.info(f"QR code already exists: {batch_id}")
                return public_url
            else:
                logger.error(f"Storage error uploading QR code: {e}")
                raise e
        except Exception as e:
            logger.error(f"Error uploading QR code: {e}")
            raise e
    
    async def store_qr_metadata(self, batch_id: str, metadata: Dict, storage_url: str):
        """Store QR code metadata in database"""
        try:
            qr_metadata = {
                "batch_id": batch_id,
                "qr_content": metadata.get("qr_content"),
                "qr_signature": metadata.get("qr_signature"),
                "storage_url": storage_url,
                "generated_at": datetime.utcnow().isoformat(),
                "metadata": json.dumps(metadata)
            }
            
            # Check if metadata already exists
            existing = self.supabase.table('qr_codes').select("*").eq('batch_id', batch_id).execute()
            
            if existing.data:
                # Update existing
                result = self.supabase.table('qr_codes').update(qr_metadata).eq('batch_id', batch_id).execute()
            else:
                # Insert new - but only if the product exists
                try:
                    result = self.supabase.table('qr_codes').insert(qr_metadata).execute()
                except Exception as e:
                    if "violates foreign key constraint" in str(e):
                        # Product doesn't exist yet, skip QR metadata for now
                        logger.warning(f"Skipping QR metadata for {batch_id} - product not found")
                        return None
                    else:
                        raise e
            
            return result.data[0] if result.data else None
            
        except Exception as e:
            logger.error(f"Error storing QR metadata: {e}")
            # Don't fail the whole process if QR metadata fails
            return None
    
    async def get_qr_code_url(self, batch_id: str) -> Optional[str]:
        """Get QR code public URL"""
        try:
            # First check if stored in metadata table
            result = self.supabase.table('qr_codes').select("storage_url").eq('batch_id', batch_id).execute()
            
            if result.data:
                return result.data[0]['storage_url']
            
            # Fallback: construct URL from storage
            file_path = f"qr-codes/{batch_id}.png"
            public_url = self.supabase.storage.from_(self.qr_bucket).get_public_url(file_path)
            return public_url
            
        except Exception as e:
            logger.error(f"Error getting QR code URL: {e}")
            return None
    
    async def get_qr_metadata(self, batch_id: str) -> Optional[Dict]:
        """Get QR code metadata"""
        try:
            result = self.supabase.table('qr_codes').select("*").eq('batch_id', batch_id).execute()
            
            if result.data:
                return result.data[0]
            return None
            
        except Exception as e:
            logger.error(f"Error getting QR metadata: {e}")
            return None
    
    # === Statistics ===
    
    async def get_system_stats(self) -> Dict:
        """Get system statistics"""
        try:
            # Get product count
            products_result = self.supabase.table('products').select("id", count="exact").execute()
            total_products = products_result.count if products_result.count else 0
            
            # Get transaction count
            transactions_result = self.supabase.table('blockchain_transactions').select("id", count="exact").execute()
            total_transactions = transactions_result.count if transactions_result.count else 0
            
            # Get recent products (last 7 days)
            seven_days_ago = (datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)).isoformat()
            recent_result = self.supabase.table('products').select("id", count="exact").gte('created_at', seven_days_ago).execute()
            recent_products = recent_result.count if recent_result.count else 0
            
            return {
                "total_products": total_products,
                "total_blockchain_transactions": total_transactions,
                "recent_products": recent_products,
                "blockchain_network": "VeChain TestNet",
                "system_status": "operational",
                "database": "Supabase PostgreSQL",
                "storage": "Supabase Storage"
            }
            
        except Exception as e:
            logger.error(f"Error getting system stats: {e}")
            return {
                "total_products": 0,
                "total_blockchain_transactions": 0,
                "recent_products": 0,
                "blockchain_network": "VeChain TestNet",
                "system_status": "error",
                "error": str(e)
            }
    
    # === Health Check ===
    
    async def health_check(self) -> Dict:
        """Check Supabase connection health"""
        try:
            # Test database connection
            result = self.supabase.table('products').select("id").limit(1).execute()
            
            # Test storage connection
            buckets = self.supabase.storage.list_buckets()
            
            return {
                "status": "healthy",
                "database": "connected",
                "storage": "connected",
                "buckets": len(buckets),
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            return {
                "status": "unhealthy",
                "database": "error",
                "storage": "error",
                "error": str(e),
                "timestamp": datetime.utcnow().isoformat()
            }

# Global Supabase service instance
supabase_service: Optional[SupabaseService] = None

def get_supabase_service() -> SupabaseService:
    """Get global Supabase service instance"""
    global supabase_service
    if supabase_service is None:
        raise Exception("Supabase service not initialized")
    return supabase_service

def init_supabase_service(url: str, key: str) -> SupabaseService:
    """Initialize global Supabase service"""
    global supabase_service
    supabase_service = SupabaseService(url, key)
    return supabase_service