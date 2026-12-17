import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaService implements OnModuleDestroy {
  private producer?: Producer;
  async publish(topic: string, key: string, value: string) {
    if (!this.producer) {
      const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092')
        .split(',')
        .map((item) => item.trim());
      const producer = new Kafka({ clientId: 'music-api', brokers }).producer();
      await producer.connect();
      this.producer = producer;
    }
    await this.producer.send({ topic, messages: [{ key, value }] });
  }
  async onModuleDestroy() {
    await this.producer?.disconnect();
  }
}
