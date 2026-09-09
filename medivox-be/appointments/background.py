import time
import threading
import logging
import os
from django.utils import timezone

logger = logging.getLogger(__name__)

def autocomplete_expired_appointments_loop():
    """
    Runs continuously in a background thread.
    Finds expired appointments and automatically marks them as completed.
    """
    from appointments.models import Appointment
    from queue_mgmt.models import QueueToken

    logger.info("Auto-complete appointments background thread started.")
    
    while True:
        try:
            now = timezone.now()
            
            # Find appointments that should have ended by now but aren't completed
            expired_appointments = Appointment.objects.filter(
                ends_at__lt=now,
                status__in=['scheduled', 'checked_in', 'in_progress']
            )

            for appt in expired_appointments:
                # Mark appointment as completed
                appt.status = 'completed'
                appt.save(update_fields=['status', 'updated_at'])
                
                # If there's an active QueueToken associated with it, complete it too
                queue_token = QueueToken.objects.filter(
                    appointment=appt,
                    status__in=[QueueToken.Status.WAITING, QueueToken.Status.CHECKED_IN, QueueToken.Status.CALLED, QueueToken.Status.IN_CONSULTATION]
                ).first()
                
                if queue_token:
                    queue_token.status = QueueToken.Status.COMPLETED
                    queue_token.served_at = now
                    queue_token.notes = (queue_token.notes or "") + "\n[Auto-completed by system]"
                    queue_token.save(update_fields=['status', 'served_at', 'notes', 'updated_at'])
                    
                logger.info(f"Auto-completed appointment {appt.id} for {appt.patient.full_name}")

        except Exception as e:
            logger.error(f"Error in autocomplete thread: {e}")
            
        # Sleep for 60 seconds before checking again
        time.sleep(60)

def start_background_thread():
    # In Django dev server, runserver starts two processes (one for the watcher).
    # We only want to start the thread in the main process.
    if os.environ.get('RUN_MAIN', None) == 'true':
        thread = threading.Thread(target=autocomplete_expired_appointments_loop, daemon=True)
        thread.start()
