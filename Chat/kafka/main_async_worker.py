# ai-agent-be/Chat/kafka/main_async_worker.py
import os
import asyncio
import json
from aiokafka import AIOKafkaConsumer
from kafka_producer import start_producer, stop_producer, send_result_to_kafka
import importlib.util

# Load module agent từ file agent_api_hr_erp.py
agent_path = os.path.join(os.path.dirname(__file__), '..', 'agent', 'agent_api_hr_erp.py')
print("Đường dẫn agent:", agent_path)  # Debug đường dẫn thực tế
spec = importlib.util.spec_from_file_location("agent_api_hr_erp", agent_path)
agent_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(agent_module)

hr_assistant = agent_module.hr_assistant
runner = agent_module.runner

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_SERVERS", "localhost:9092")
KAFKA_REQUEST_TOPIC = os.getenv("KAFKA_REQUEST_TOPIC", "erp.hr.request")

async def process_message(msg):
    try:
        payload = json.loads(msg.value.decode("utf-8"))
        user_id = payload.get("fromUserId")
        message = payload.get("content")
        room_id = payload.get("roomId") # lấy roomId từ request payload
        request_id = payload.get("request_id") or "unknown"
        if not user_id or not message:
            print("❌ Thiếu user_id hoặc message trong payload")
            return

        print(f"\n──────────────────────────────────────────────────")
        print(f"📥 [KAFKA RECEIVE] Nhận tin nhắn từ User: {message}")
        print(f"🤖 [AI THINKING] AI đang suy nghĩ và chọn Tools...")

        result = await runner.run(hr_assistant, message)
        response = result.final_output

        print(f"💡 [AI FINAL OUTPUT] Kết quả AI trả lời:\n{response}")
        print(f"──────────────────────────────────────────────────\n")

        # Gửi lại vào Kafka response 

        await send_result_to_kafka(request_id, user_id, response, room_id)
        print(f"✅ Đã xử lý xong cho {user_id} (room: {room_id})")
        
    except Exception as e:
        print(f"❌ Lỗi xử lý yêu cầu: {e}")
        

async def main():
    await start_producer()
    consumer = AIOKafkaConsumer(
        KAFKA_REQUEST_TOPIC,
        bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        group_id="hr-python-agent-group"
        
    )
    await consumer.start()
    print("🚀 Python Worker đã khởi động và đang lắng nghe Kafka...", flush=True)
    try:
        async for msg in consumer:
            await process_message(msg)
    finally:
        await consumer.stop()
        await stop_producer()

if __name__ == "__main__":
    asyncio.run(main())
