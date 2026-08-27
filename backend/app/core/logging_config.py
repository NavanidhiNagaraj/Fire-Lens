import logging
import sys
import json
from datetime import datetime, timezone

class StructuredFormatter(logging.Formatter):
    """Structured log formatter ensuring no secrets are logged."""
    def format(self, record):
        log_obj = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if hasattr(record, "data") and isinstance(record.data, dict):
            # Sanitize any key containing key, secret, token, password
            sanitized = {}
            for k, v in record.data.items():
                if any(sec in k.lower() for sec in ["key", "secret", "token", "password", "auth"]):
                    sanitized[k] = "***REDACTED***"
                else:
                    sanitized[k] = v
            log_obj["data"] = sanitized

        if record.exc_info:
            log_obj["exception"] = self.formatException(record.exc_info)

        return json.dumps(log_obj)

def setup_logging():
    logger = logging.getLogger("firelens")
    logger.setLevel(logging.INFO)
    
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(logging.Formatter("[%(asctime)s] [%(levelname)s] [%(name)s]: %(message)s"))
        logger.addHandler(handler)
        
    return logger

logger = setup_logging()
