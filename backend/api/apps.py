from django.apps import AppConfig
import threading
import os
import sys

class ApiConfig(AppConfig):
    name = 'api'

    def ready(self):
        import api.signals
        
        # Prevent the thread from spawning in the watcher process when autoreload is enabled
        # It should ONLY run in the main worker process (where RUN_MAIN is 'true')
        if os.environ.get('RUN_MAIN', None) != 'true':
            return
        
        if 'runserver' not in sys.argv:
            return
            
        # [DISABLED FOR NOW] Backup offline continuous sync is disabled.
        # from .biometric_service import start_continuous_sync
        
        # sync_thread = threading.Thread(
        #     target=start_continuous_sync, 
        #     kwargs={'interval_seconds': 15}, 
        #     daemon=True
        # )
        # sync_thread.start()
