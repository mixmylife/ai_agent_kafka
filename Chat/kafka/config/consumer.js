// kafka/consumer.js
const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "chat-result-consumer",
  brokers: [process.env.KAFKA_SERVERS || "localhost:9092"],
});

const consumer = kafka.consumer({ groupId: "hr-node-consumer-group" });

let isRunning = false;//là cờ (flag) để đánh dấu xem Kafka Consumer đã khởi chạy (run) hay chưa, giúp tránh việc gọi lại subscribe() hoặc run() nhiều lần, gây lỗi.

async function startKafkaConsumer(topic, handler) {
  if (!isRunning)//Nếu chưa chạy, thì tiến hành connect, subscribe, và run.
     {
    await consumer.connect();
    await consumer.subscribe({ topic, fromBeginning: false });
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          console.log(message, "python");
          const msg = JSON.parse(message.value.toString());
          await handler(msg);
        } catch (err) {
          console.error("Kafka message error:", err);
        }
      },
    });
    isRunning = true;//Sau khi đã subscribe và run thành công, đánh dấu trạng thái là đã chạy → các lần gọi sau sẽ bỏ qua không khởi động lại nữa.
  } else {
    console.log("Kafka consumer is already running, skipping re-subscribe.");
  }
}

module.exports = { startKafkaConsumer };


//  FIX lỗi KafkaJSNonRetriableError: Cannot subscribe to topic while consumer is running
//  Nguyên nhân: KafkaJS không cho phép gọi lại consumer.subscribe() khi consumer đang chạy.
//  Giải pháp: Thêm biến `isRunning` để đảm bảo mỗi topic chỉ subscribe + run đúng 1 lần duy nhất.
//  Lợi ích: Tránh crash app khi gọi nhiều lần hàm startKafkaConsumer trong quá trình chạy.
//  Cách hoạt động: Nếu consumer chưa chạy thì connect + subscribe + run; nếu đã chạy thì bỏ qua để an toàn.
