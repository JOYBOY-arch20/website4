"""
ASGI config for freshlogic project.
"""

import os
import sys
from django.core.asgi import get_asgi_application

# Add the parent directory to path so the 'freshlogic' package is found
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'freshlogic.settings')

application = get_asgi_application()