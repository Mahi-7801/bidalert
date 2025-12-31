"""
Local MySQL Database Service
Replaces InsForge/Supabase with local MySQL database
"""

import pymysql
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional
import json
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class MySQLDatabase:
    def __init__(self):
        self.config = {
            'host': os.getenv('MYSQL_HOST', 'localhost'),
            'port': int(os.getenv('MYSQL_PORT', 3306)),
            'user': os.getenv('MYSQL_USER', 'root'),
            'password': os.getenv('MYSQL_PASSWORD', 'scraper-dashboard12@#!@#'),
            'database': os.getenv('MYSQL_DATABASE', 'tender_ease'),
            'charset': 'utf8mb4',
            'cursorclass': pymysql.cursors.DictCursor
        }
        logger.info(f"🔧 Initialized MySQLDatabase with host={self.config['host']}, user={self.config['user']}, database={self.config['database']}")
    
    def get_connection(self):
        """Get database connection"""
        try:
            conn = pymysql.connect(**self.config)
            # logger.info("🔌 Database connection established") # Commented out to reduce noise
            return conn
        except Exception as e:
            logger.error(f"❌ Failed to connect to database: {e}")
            raise e
    
    # Documents operations
    def insert_document(self, user_id: str, filename: str, document_type: str, 
                       file_key: str, file_size: int, content: bytes = None) -> str:
        """Insert a new document"""
        doc_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            logger.info(f"📄 Inserting document: {filename} (ID: {doc_id})")
            with conn.cursor() as cursor:
                sql = """
                    INSERT INTO documents 
                    (id, user_id, filename, document_type, file_key, file_size, content, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, 'uploaded')
                """
                cursor.execute(sql, (doc_id, user_id, filename, document_type, file_key, file_size, content))
            conn.commit()
            logger.info(f"✅ Document inserted successfully: {doc_id}")
            return doc_id
        finally:
            conn.close()
    
    def get_documents(self, user_id: Optional[str] = None) -> List[Dict]:
        """Get all documents, optionally filtered by user_id"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                columns = "id, user_id, filename, document_type, file_key, file_size, status, created_at"
                if user_id:
                    sql = f"SELECT {columns} FROM documents WHERE user_id = %s ORDER BY created_at DESC"
                    cursor.execute(sql, (user_id,))
                else:
                    sql = f"SELECT {columns} FROM documents ORDER BY created_at DESC"
                    cursor.execute(sql)
                results = cursor.fetchall()
            for doc in results:
                for key, val in doc.items():
                    if hasattr(val, 'isoformat'):
                        doc[key] = val.isoformat()
            return results
        finally:
            conn.close()
    
    def get_document_by_id(self, doc_id: str) -> Optional[Dict]:
        """Get a single document by ID (metadata only)"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                columns = "id, user_id, filename, document_type, file_key, file_size, status, created_at"
                sql = f"SELECT {columns} FROM documents WHERE id = %s"
                cursor.execute(sql, (doc_id,))
                result = cursor.fetchone()
                if result:
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return result
        finally:
            conn.close()
    
    # Document analyses operations
    def get_document_binary(self, doc_id: str) -> Optional[bytes]:
        """Get the actual binary content of a document"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = "SELECT content FROM documents WHERE id = %s"
                cursor.execute(sql, (doc_id,))
                result = cursor.fetchone()
                return result['content'] if result else None
        finally:
            conn.close()

    def insert_analysis(self, document_id: str, user_id: str, extracted_data: Dict,
                       key_points: List, summary: str, compliance_score: int,
                       ai_model: str = 'gemini') -> str:
        """Insert document analysis"""
        analysis_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    INSERT INTO document_analyses 
                    (id, document_id, user_id, extracted_data, key_points, summary, 
                     compliance_score, ai_model)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """
                cursor.execute(sql, (
                    analysis_id, document_id, user_id,
                    json.dumps(extracted_data), json.dumps(key_points),
                    summary, compliance_score, ai_model
                ))
            conn.commit()
            return analysis_id
        finally:
            conn.close()
    
    def get_analysis_by_document(self, document_id: str) -> Optional[Dict]:
        """Get analysis for a document"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = "SELECT * FROM document_analyses WHERE document_id = %s"
                cursor.execute(sql, (document_id,))
                result = cursor.fetchone()
                if result:
                    # Parse JSON fields
                    if result.get('extracted_data'):
                        result['extracted_data'] = json.loads(result['extracted_data']) if isinstance(result['extracted_data'], str) else result['extracted_data']
                    if result.get('key_points'):
                        result['key_points'] = json.loads(result['key_points']) if isinstance(result['key_points'], str) else result['key_points']
                    if result.get('created_at'):
                        result['created_at'] = result['created_at'].isoformat() if hasattr(result['created_at'], 'isoformat') else result['created_at']
                    
                    # Convert any other date fields
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return result
        finally:
            conn.close()

    def get_analyses(self, user_id: Optional[str] = None) -> List[Dict]:
        """Get all analyses, optionally filtered by user"""
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                if user_id:
                    sql = "SELECT * FROM document_analyses WHERE user_id = %s ORDER BY created_at DESC"
                    cursor.execute(sql, (user_id,))
                else:
                    sql = "SELECT * FROM document_analyses ORDER BY created_at DESC"
                    cursor.execute(sql)
                
                results = cursor.fetchall()
                for result in results:
                    if result.get('extracted_data'):
                        result['extracted_data'] = json.loads(result['extracted_data']) if isinstance(result['extracted_data'], str) else result['extracted_data']
                    if result.get('key_points'):
                        result['key_points'] = json.loads(result['key_points']) if isinstance(result['key_points'], str) else result['key_points']
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return results
        finally:
            conn.close()

    
    # Evaluations operations
    def insert_evaluation(self, document_id: str, evaluator_id: str, criteria: Dict,
                         scores: Dict, overall_score: float, strengths: List,
                         weaknesses: List, recommendations: str, ai_confidence: float,
                         status: str = 'Pending') -> str:
        """Insert bid evaluation"""
        eval_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    INSERT INTO evaluations 
                    (id, document_id, evaluator_id, criteria, scores, overall_score,
                     strengths, weaknesses, recommendations, ai_confidence, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """
                cursor.execute(sql, (
                    eval_id, document_id, evaluator_id,
                    json.dumps(criteria), json.dumps(scores), overall_score,
                    json.dumps(strengths), json.dumps(weaknesses),
                    recommendations, ai_confidence, status
                ))
            conn.commit()
            return eval_id
        finally:
            conn.close()
    
    def save_evaluation(self, **kwargs) -> str:
        """Alias for insert_evaluation for compatibility"""
        return self.insert_evaluation(**kwargs)

    def update_evaluation_status(self, eval_id: str, status: str) -> bool:
        """Update evaluation status (e.g. Approved, Rejected)"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = "UPDATE evaluations SET status = %s WHERE id = %s"
                cursor.execute(sql, (status, eval_id))
            conn.commit()
            return True
        except Exception as e:
            logger.error(f"Error updating evaluation status: {e}")
            return False
        finally:
            conn.close()
    
    def get_evaluations(self, evaluator_id: Optional[str] = None) -> List[Dict]:
        """Get evaluations, optionally filtered by evaluator"""
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                if evaluator_id:
                    sql = "SELECT * FROM evaluations WHERE evaluator_id = %s ORDER BY created_at DESC"
                    cursor.execute(sql, (evaluator_id,))
                else:
                    sql = "SELECT * FROM evaluations ORDER BY created_at DESC"
                    cursor.execute(sql)
                
                results = cursor.fetchall()
                for result in results:
                    if result.get('criteria'):
                        result['criteria'] = json.loads(result['criteria']) if isinstance(result['criteria'], str) else result['criteria']
                    if result.get('scores'):
                        result['scores'] = json.loads(result['scores']) if isinstance(result['scores'], str) else result['scores']
                    if result.get('strengths'):
                        result['strengths'] = json.loads(result['strengths']) if isinstance(result['strengths'], str) else result['strengths']
                    if result.get('weaknesses'):
                        result['weaknesses'] = json.loads(result['weaknesses']) if isinstance(result['weaknesses'], str) else result['weaknesses']
                    
                    # Ensure status exists in result
                    if 'status' not in result:
                        result['status'] = 'Pending'
                        
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return results
        finally:
            conn.close()

    def get_evaluation_by_id(self, eval_id: str) -> Optional[Dict]:
        """Get a single evaluation by ID"""
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                sql = "SELECT e.*, u.email as user_email FROM evaluations e JOIN users u ON e.evaluator_id = u.id WHERE e.id = %s"
                cursor.execute(sql, (eval_id,))
                result = cursor.fetchone()
                if result:
                    # Parse JSON fields
                    for field in ['criteria', 'scores', 'strengths', 'weaknesses']:
                        if result.get(field):
                            result[field] = json.loads(result[field]) if isinstance(result[field], str) else result[field]
                    if 'status' not in result:
                        result['status'] = 'Pending'
                    return result
                return None
        finally:
            conn.close()

    
    # Audit logs operations
    def insert_audit_log(self, user_id: str, action_type: str, document_id: Optional[str],
                        details: Dict, ip_address: Optional[str] = None,
                        user_agent: Optional[str] = None) -> str:
        """Insert audit log entry"""
        log_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    INSERT INTO audit_logs 
                    (id, user_id, action_type, document_id, details, ip_address, user_agent)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                """
                cursor.execute(sql, (
                    log_id, user_id, action_type, document_id,
                    json.dumps(details), ip_address, user_agent
                ))
            conn.commit()
            return log_id
        finally:
            conn.close()

    def log_audit(self, user_id: str, action: str, details: Any, document_id: str = None):
        """Robust audit logging that automatically includes extra context (username, doc, project, etc)"""
        user_name = "Unknown User"
        user_email = "Unknown Email"
        try:
            # Handle hardcoded admin/system IDs from frontend or backend
            if user_id in ['admin', 'ADMIN_SYSTEM', 'SYSTEM']:
                user_name = "System Administrator"
                user_email = "admin@tenderease.local"
            else:
                # Try to resolve user
                user = self.get_user_by_id(user_id)
                if not user:
                    # Maybe user_id is actually the email
                    user = self.get_user_by_email(user_id)
                
                if user:
                    user_name = user.get('full_name', user_name)
                    user_email = user.get('email', user_email)
                else:
                    # If we still haven't found a user but user_id looks like an email
                    if user_id and '@' in str(user_id):
                        user_email = user_id
        except: pass
        
        doc_name = "N/A"
        if document_id:
            try:
                doc = self.get_document_by_id(document_id)
                if doc:
                    doc_name = doc.get('filename', doc_name)
            except: pass
            
        if isinstance(details, dict):
            final_details = details.copy()
        else:
            final_details = {"info": str(details)}
            
        final_details.update({
            "username": user_name,
            "email": user_email,
            "document": doc_name,
            "action_taken": action.replace('_', ' ').title()
        })
        
        # Add Evaluation Specifics
        if 'evaluation' in action.lower():
            if 'source' not in final_details:
                final_details['source'] = "Manual Evaluation" if 'admin' in user_email or 'officer' in user_email else "AI Detection Engine"
            if 'evaluation_status' not in final_details:
                # If we have a status in details, use it, otherwise check action
                status_val = final_details.get('status', final_details.get('qualification_status', None))
                if status_val:
                    final_details['evaluation_status'] = status_val
                else:
                    final_details['evaluation_status'] = "Completed" if 'auto_save' in action or 'save' in action else "In Progress"
            if 'document_type' not in final_details:
                final_details['document_type'] = "Technical Bid Evaluation"
        elif 'pdf_generated' in action.lower():
            if 'source' not in final_details:
                final_details['source'] = "AI Drafting Engine"
            if 'evaluation_status' not in final_details:
                 final_details['evaluation_status'] = "Completed"
            if 'document_type' not in final_details:
                final_details['document_type'] = "RFP Document"
        
        # Try to find project name and budget if document_id is present
        if document_id:
            try:
                # Check for document details first (filename might have vendor info)
                doc = self.get_document_by_id(document_id)
                if doc:
                    doc_filename = doc.get('filename', '')
                    if 'vendor_name' not in final_details or final_details['vendor_name'] == 'N/A':
                        # Check if filename is like vendor_doc.pdf
                        if '_' in doc_filename and not doc_filename.startswith('RFP_') and not doc_filename.startswith('BID_'):
                            final_details['vendor_name'] = doc_filename.split('_')[0].title()
                
                # Check analyses for project info
                analysis = self.get_analysis_by_document(document_id)
                if analysis:
                    # Try top level analysis fields first
                    if 'project_name' not in final_details or final_details['project_name'] == 'N/A':
                         final_details['project_name'] = analysis.get('project_name', analysis.get('project_title', 'N/A'))
                    
                    data = analysis.get('extracted_data', {})
                    if isinstance(data, dict):
                        # Case-insensitive and multi-format key check
                        def get_any(d, keys):
                            for k in keys:
                                if k in d and d[k] and d[k] != 'N/A':
                                    return d[k]
                            return 'N/A'

                        if 'project_name' not in final_details or final_details['project_name'] == 'N/A':
                            final_details['project_name'] = get_any(data, ['project_title', 'projectName', 'project_name', 'nameOfWork', 'name_of_work'])
                        
                        if 'vendor_name' not in final_details or final_details['vendor_name'] == 'N/A':
                            final_details['vendor_name'] = get_any(data, ['bidder_name', 'vendorName', 'vendor_name', 'contractor_name', 'organization'])
                        
                        if 'budget' not in final_details or final_details['budget'] == 'N/A':
                            cost = get_any(data, ['estimated_cost', 'estimatedCost', 'project_cost', 'projectCost', 'budget', 'total_amount'])
                            if cost != 'N/A':
                                # Format budget if it's just a number
                                if str(cost).replace('.','',1).isdigit():
                                    final_details['budget'] = f"₹ {cost}"
                                else:
                                    final_details['budget'] = cost
            except: pass

        print(f"📝 Logging Audit: User={user_id}, Action={action}, Doc={document_id}")
        return self.insert_audit_log(
            user_id=user_id,
            action_type=action,
            document_id=document_id,
            details=final_details
        )
    
    def get_audit_logs(self, user_id: Optional[str] = None, limit: int = 100) -> List[Dict]:
        """Get audit logs, optionally filtered by user"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                if user_id:
                    sql = "SELECT * FROM audit_logs WHERE user_id = %s ORDER BY created_at DESC LIMIT %s"
                    cursor.execute(sql, (user_id, limit))
                else:
                    sql = "SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT %s"
                    cursor.execute(sql, (limit,))
                results = cursor.fetchall()
                # Parse JSON details and dates
                for result in results:
                    if result.get('details'):
                        result['details'] = json.loads(result['details']) if isinstance(result['details'], str) else result['details']
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return results
        finally:
            conn.close()

    # User operations
    def insert_user(self, email: str, password_hash: str, full_name: str, role: str = 'user') -> str:
        """
        Insert a new user
        Note: role argument is kept for compatibility but not used in DB if column is removed
        """
        user_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                # User removed role from table, so we don't insert it
                sql = """
                    INSERT INTO users 
                    (id, email, password_hash, full_name, is_active)
                    VALUES (%s, %s, %s, %s, 1)
                """
                cursor.execute(sql, (user_id, email, password_hash, full_name))
            conn.commit()
            logger.info(f"✅ User registered successfully: {email}")
            return user_id
        finally:
            conn.close()

    def get_user_by_email(self, email: str) -> Optional[Dict]:
        """Get user by email for login"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = "SELECT * FROM users WHERE email = %s"
                cursor.execute(sql, (email,))
                return cursor.fetchone()
        finally:
            conn.close()

    def get_user_by_id(self, user_id: str) -> Optional[Dict]:
        """Get user by ID"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = "SELECT id, email, full_name, created_at, last_login FROM users WHERE id = %s"
                cursor.execute(sql, (user_id,))
                result = cursor.fetchone()
                if result:
                    # Convert datetime to string
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return result
        finally:
            conn.close()

    def update_user_last_login(self, user_id: str):
        """Update last login timestamp"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = "UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = %s"
                cursor.execute(sql, (user_id,))
            conn.commit()
        finally:
            conn.close()

    def get_all_users(self) -> List[Dict]:
        """Get all users from the database"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                # Removed 'role' from selection as per user request
                sql = "SELECT id, email, full_name, created_at, last_login, is_active FROM users ORDER BY created_at DESC"
                cursor.execute(sql)
                results = cursor.fetchall()
            for user in results:
                for key, val in user.items():
                    if hasattr(val, 'isoformat'):
                        user[key] = val.isoformat()
            return results
        finally:
            conn.close()

    # Drafts operations
    def insert_draft(self, user_id: str, project_title: str, tender_category: str, content: str) -> str:
        """Insert a new tender draft"""
        draft_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    INSERT INTO tender_drafts 
                    (id, user_id, project_title, tender_category, content)
                    VALUES (%s, %s, %s, %s, %s)
                """
                cursor.execute(sql, (draft_id, user_id, project_title, tender_category, content))
            conn.commit()
            print(f"✅ Draft saved successfully: {draft_id}")
            return draft_id
        finally:
            conn.close()

    def get_drafts(self, user_id: Optional[str] = None) -> List[Dict]:
        """Get drafts, optionally filtered by user_id"""
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                if user_id:
                    sql = "SELECT * FROM tender_drafts WHERE user_id = %s ORDER BY created_at DESC"
                    cursor.execute(sql, (user_id,))
                else:
                    sql = "SELECT * FROM tender_drafts ORDER BY created_at DESC"
                    cursor.execute(sql)
                
                drafts = cursor.fetchall()
                
                # Convert datetime to string
                for draft in drafts:
                    if 'created_at' in draft and draft['created_at']:
                        draft['created_at'] = draft['created_at'].isoformat()
                    if 'updated_at' in draft and draft['updated_at']:
                        draft['updated_at'] = draft['updated_at'].isoformat()
                return drafts
        finally:
            conn.close()

    def insert_comparison(self, user_id: str, title: str, vendors_data: List[Dict]) -> str:
        """Insert a new comparison result"""
        comp_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                INSERT INTO comparisons (id, user_id, title, vendors_data)
                VALUES (%s, %s, %s, %s)
                """
                cursor.execute(sql, (comp_id, user_id, title, json.dumps(vendors_data)))
                conn.commit()
                return comp_id
        finally:
            conn.close()

    def get_comparisons(self, user_id: str) -> List[Dict]:
        """Get comparisons for a user"""
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                sql = "SELECT * FROM comparisons WHERE user_id = %s ORDER BY created_at DESC"
                cursor.execute(sql, (user_id,))
                comparisons = cursor.fetchall()
                
                for comp in comparisons:
                    if 'vendors_data' in comp and comp['vendors_data']:
                        comp['vendors_data'] = json.loads(comp['vendors_data'])
                    if 'created_at' in comp and comp['created_at']:
                        comp['created_at'] = comp['created_at'].isoformat()
                return comparisons
        finally:
            conn.close()

    def delete_document(self, doc_id: str) -> bool:
        """Delete a document and related analysis/evaluations"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                # Delete related records first
                cursor.execute("DELETE FROM evaluations WHERE document_id = %s", (doc_id,))
                cursor.execute("DELETE FROM document_analyses WHERE document_id = %s", (doc_id,))
                cursor.execute("DELETE FROM documents WHERE id = %s", (doc_id,))
                conn.commit()
                return True
        except Exception as e:
            logger.error(f"Error deleting document {doc_id}: {e}")
            conn.rollback()
            return False
        finally:
            conn.close()




    # Bid Evaluation Flow Operations
    def insert_bid_evaluation_flow(self, bidder_name: str, offer_details: Dict,
                                  evaluation_score: float = 0.0, user_id: str = None, 
                                  user_email: str = None) -> str:
        """Insert a new bid evaluation flow with user tracking"""
        flow_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    INSERT INTO bid_evaluation_flows
                    (id, user_id, user_email, bidder_name, offer_details, evaluation_score, approval_status, qualification_status)
                    VALUES (%s, %s, %s, %s, %s, %s, 'Pending', 'Pending')
                """
                cursor.execute(sql, (
                    flow_id, user_id, user_email, bidder_name, json.dumps(offer_details), evaluation_score
                ))
            conn.commit()
            logger.info(f"✅ Bid flow created for user {user_email}: {flow_id}")
            return flow_id
        except Exception as e:
            logger.error(f"Error inserting bid flow: {e}")
            raise e
        finally:
            conn.close()

    def get_bid_evaluation_flows(self, user_id: Optional[str] = None, user_role: Optional[str] = None) -> List[Dict]:
        """Get bid evaluation flows with role-based filtering
        
        Args:
            user_id: Filter by user_id (for regular users)
            user_role: User role ('admin', 'officer', or 'user')
            
        Returns:
            List of evaluation flows based on access control
        """
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                # Admin and Officer see ALL flows
                if user_role in ['admin', 'officer']:
                    sql = "SELECT * FROM bid_evaluation_flows ORDER BY created_at DESC"
                    cursor.execute(sql)
                # Regular users see ONLY their own flows
                elif user_id:
                    sql = "SELECT * FROM bid_evaluation_flows WHERE user_id = %s ORDER BY created_at DESC"
                    cursor.execute(sql, (user_id,))
                else:
                    # No user_id and not admin/officer = return empty
                    return []
                    
                results = cursor.fetchall()
                
                for result in results:
                    if result.get('offer_details'):
                        result['offer_details'] = json.loads(result['offer_details']) if isinstance(result['offer_details'], str) else result['offer_details']
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return results
        finally:
            conn.close()

    def update_bid_evaluation_flow(self, flow_id: str, updates: Dict) -> bool:
        """Update bid evaluation flow fields"""
        conn = self.get_connection()
        try:
            allowed_fields = ['evaluation_score', 'approval_status', 'qualification_status']
            update_fields = []
            values = []
            
            for field, value in updates.items():
                if field in allowed_fields:
                    update_fields.append(f"{field} = %s")
                    values.append(value)
            
            if not update_fields:
                return False
                
            sql = f"UPDATE bid_evaluation_flows SET {', '.join(update_fields)} WHERE id = %s"
            values.append(flow_id)
            
            with conn.cursor() as cursor:
                cursor.execute(sql, tuple(values))
            conn.commit()
            return True
        except Exception as e:
            logger.error(f"Error updating bid flow: {e}")
            return False
        finally:
            conn.close()

    # Approval Workflow Operations
    def submit_for_approval(self, document_id: str, audit_log_id: Optional[str],
                           submitted_by: str, submitted_by_name: str,
                           user_email: str, user_name: str,
                           action_type: str, details: Dict) -> str:
        """Submit a document/action for admin approval"""
        approval_id = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    INSERT INTO approvals
                    (id, document_id, audit_log_id, submitted_by, submitted_by_name,
                     user_email, user_name, action_type, details, approval_status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'pending')
                """
                cursor.execute(sql, (
                    approval_id, document_id, audit_log_id, submitted_by, submitted_by_name,
                    user_email, user_name, action_type, json.dumps(details)
                ))
            conn.commit()
            logger.info(f"✅ Submitted for approval: {approval_id}")
            return approval_id
        except Exception as e:
            logger.error(f"Error submitting for approval: {e}")
            raise e
        finally:
            conn.close()

    def get_pending_approvals(self, admin_id: Optional[str] = None) -> List[Dict]:
        """Get all pending approvals for admin review"""
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                sql = """
                    SELECT * FROM approvals 
                    WHERE approval_status = 'pending'
                    ORDER BY submitted_at DESC
                """
                cursor.execute(sql)
                results = cursor.fetchall()
                
                for result in results:
                    if result.get('details'):
                        result['details'] = json.loads(result['details']) if isinstance(result['details'], str) else result['details']
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return results
        finally:
            conn.close()

    def approve_submission(self, approval_id: str, approved_by: str, 
                          approved_by_name: str) -> bool:
        """Approve a pending submission"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    UPDATE approvals 
                    SET approval_status = 'approved',
                        approved_by = %s,
                        approved_by_name = %s,
                        approved_at = CURRENT_TIMESTAMP
                    WHERE id = %s
                """
                cursor.execute(sql, (approved_by, approved_by_name, approval_id))
            conn.commit()
            logger.info(f"✅ Approval granted: {approval_id}")
            return True
        except Exception as e:
            logger.error(f"Error approving submission: {e}")
            return False
            conn.close()

    # Financial Bids Operations
    def insert_financial_bid(self, financial_eval_id: str, bidder_name: str, register_type: str,
                            bid_id: str, tender_id: str, base_quote: float, gst_rate: float,
                            tds_rate: float, cess_rate: float, net_value: float, rank: int,
                            status: str = 'Draft') -> str:
        """Insert a financial bid record"""
        bid_id_uuid = str(uuid.uuid4())
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    INSERT INTO financial_bids 
                    (id, financial_eval_id, bidder_name, register_type, bid_id, tender_id,
                     base_quote, gst_rate, tds_rate, cess_rate, net_value, rank, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """
                cursor.execute(sql, (
                    bid_id_uuid, financial_eval_id, bidder_name, register_type, bid_id, tender_id,
                    base_quote, gst_rate, tds_rate, cess_rate, net_value, rank, status
                ))
            conn.commit()
            logger.info(f"✅ Financial bid saved: {bid_id_uuid}")
            return bid_id_uuid
        finally:
            conn.close()

    def get_financial_bids(self, financial_eval_id: Optional[str] = None) -> List[Dict]:
        """Get financial bids, optionally filtered by financial_eval_id"""
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                if financial_eval_id:
                    sql = "SELECT * FROM financial_bids WHERE financial_eval_id = %s ORDER BY net_value ASC"
                    cursor.execute(sql, (financial_eval_id,))
                else:
                    sql = "SELECT * FROM financial_bids ORDER BY created_at DESC"
                    cursor.execute(sql)
                
                results = cursor.fetchall()
                for result in results:
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return results
        finally:
            conn.close()

    def reject_submission(self, approval_id: str, approved_by: str,
                         approved_by_name: str, reason: str) -> bool:
        """Reject a pending submission"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                sql = """
                    UPDATE approvals 
                    SET approval_status = 'rejected',
                        approved_by = %s,
                        approved_by_name = %s,
                        approved_at = CURRENT_TIMESTAMP,
                        rejection_reason = %s
                    WHERE id = %s
                """
                cursor.execute(sql, (approved_by, approved_by_name, reason, approval_id))
            conn.commit()
            logger.info(f"❌ Approval rejected: {approval_id}")
            return True
        except Exception as e:
            logger.error(f"Error rejecting submission: {e}")
            return False
        finally:
            conn.close()

    def get_approval_by_id(self, approval_id: str) -> Optional[Dict]:
        """Get approval details by ID"""
        conn = self.get_connection()
        try:
            with conn.cursor(pymysql.cursors.DictCursor) as cursor:
                sql = "SELECT * FROM approvals WHERE id = %s"
                cursor.execute(sql, (approval_id,))
                result = cursor.fetchone()
                if result:
                    if result.get('details'):
                        result['details'] = json.loads(result['details']) if isinstance(result['details'], str) else result['details']
                    for key, val in result.items():
                        if hasattr(val, 'isoformat'):
                            result[key] = val.isoformat()
                return result
        finally:
            conn.close()

# Create singleton instance
db = MySQLDatabase()
