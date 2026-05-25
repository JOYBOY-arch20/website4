#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import sys


def main():
    """Run administrative tasks."""
    # Add the parent directory (backend/) to sys.path so 'freshlogic' can be imported as a package.
    # This allows the project to be run correctly from inside the freshlogic folder.
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'freshlogic.settings')
        
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc

    # If running the server, default to 8001 to bypass browser HTTPS caching on 8000
    if len(sys.argv) == 2 and sys.argv[1] == 'runserver':
        sys.argv.append('8001')

    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()