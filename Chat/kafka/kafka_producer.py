# kafka_producer.py
import os
import json
import asyncio
from aiokafka import AIOKafkaProducer
from dotenv import load_dotenv

load_dotenv()

KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_SERVERS", "localhost:9092")
KAFKA_RESULT_TOPIC = os.getenv("KAFKA_RESULT_TOPIC", "erp.hr.response")

# Producer global instance
producer: AIOKafkaProducer = None


async def start_producer():
    """Khởi động Kafka producer toàn cục"""
    global producer
    if producer is None:
        loop = asyncio.get_running_loop()
        producer = AIOKafkaProducer(
            loop=loop,
            bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
        )
        await producer.start()
        print(f"🚀 Kafka Producer đã kết nối đến {KAFKA_BOOTSTRAP_SERVERS}")


async def stop_producer():
    """Dừng producer khi shutdown"""
    global producer
    if producer is not None:
        await producer.stop()
        print("🛑 Kafka Producer đã dừng")

async def send_result_to_kafka(request_id: str, user_id: str, result: str, room_id: str):

    """Gửi message trả về qua Kafka"""
    global producer
    if producer is None:
        raise RuntimeError("❌ Kafka Producer chưa được khởi tạo!")

    try:
        message = {
            "request_id": str(request_id),
            "user_id": str(user_id),
            "room_id": str(room_id),   
            "result": result,
            
        }
        payload = json.dumps(message).encode("utf-8")
        await producer.send_and_wait(KAFKA_RESULT_TOPIC, payload)
        print(f"📤Đã gửi kết quả tới Kafka topic `{KAFKA_RESULT_TOPIC}` cho user `{user_id}`, room `{room_id}`")

    except Exception as e:
        print(f"❌ Lỗi khi gửi Kafka message: {e}")
