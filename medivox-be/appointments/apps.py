from django.apps import AppConfig


class AppointmentsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "appointments"

    def ready(self):
        import appointments.signals
        
        # Start the background thread for auto-completing expired appointments
        from .background import start_background_thread
        start_background_thread()
