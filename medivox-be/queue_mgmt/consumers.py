import json
from channels.generic.websocket import AsyncWebsocketConsumer

class QueueConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        user = self.scope.get("user")
        
        # Check if user is authenticated
        if not user or not user.is_authenticated:
            await self.close()
            return
            
        self.doctor_id = self.scope["url_route"]["kwargs"]["doctor_id"]
        
        # Authorization check: Doctors can only subscribe to their own queue, admins to any
        if user.role == "doctor":
            from asgiref.sync import sync_to_async
            from doctors.models import Doctor
            @sync_to_async
            def check_doc_access():
                doc = Doctor.objects.filter(user_id=user.id).first()
                if doc:
                    return str(doc.id) == str(self.doctor_id)
                return False
            
            if not await check_doc_access():
                await self.close()
                return
        elif user.role not in ["clinic_admin", "receptionist"]:
            await self.close()
            return

        self.group_name = f"doctor_queue_{self.doctor_id}"

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )
        await self.accept()
        
        # Send a connection success event
        await self.send(text_data=json.dumps({
            "type": "connection.established",
            "message": "Connected to queue updates."
        }))

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )

    async def queue_message(self, event):
        """
        Handler for messages broadcasted to the group.
        Expected event format: { "type": "queue.message", "event": "queue.updated", "payload": { ... } }
        """
        await self.send(text_data=json.dumps({
            "type": event.get("event", "queue.updated"),
            "payload": event.get("payload", {})
        }))
