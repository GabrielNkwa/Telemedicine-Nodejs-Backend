// src/jobs/emailQueue.js
import { Queue, Worker } from "bullmq";
import { sendEmail } from "../utils/email.js";

const connection = { 
    url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    enableOfflineQueue: false,
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        if (times > 10) return null;
        return delay;
    }
};

let emailQueue = null;
let emailWorker = null;
let isEmailQueueReady = false;
let queueErrorLogged = false;

// Initialize email queue and worker with error handling
const initializeEmailQueue = () => {
    try {
        emailQueue = new Queue("emailQueue", { 
            connection,
            defaultJobOptions: {
                attempts: 3,
                backoff: { type: 'exponential', delay: 1000 }
            }
        });

        // Worker to process jobs
        emailWorker = new Worker(
            "emailQueue",
            async job => {
                try {
                    const { to, subject, html } = job.data;
                    await sendEmail({ to, subject, html });
                } catch (error) {
                    console.error(`Error processing email job ${job.id}:`, error.message);
                    throw error; // Re-throw to trigger BullMQ retry logic
                }
            },
            { connection }
        );

        // Queue error handling - log only once
        emailQueue.on('error', err => {
            if (!queueErrorLogged) {
                console.error('Email queue initialization error:', err.message);
                queueErrorLogged = true;
            }
        });

        // Worker error handling - log only first error
        let workerErrorLogged = false;
        emailWorker.on('error', err => {
            if (!workerErrorLogged) {
                console.error('Email worker error:', err.message);
                workerErrorLogged = true;
            }
        });

        emailWorker.on('failed', (job, err) => {
            console.error(`Email job ${job?.id} failed after ${job?.attemptsMade} attempts: ${err.message}`);
        });

        emailWorker.on('completed', (job) => {
            console.log(`Email job ${job.id} completed successfully`);
        });

        isEmailQueueReady = true;
        console.log('Email queue initialized successfully');
    } catch (error) {
        console.error('Failed to initialize email queue:', error.message);
        console.warn('Email jobs will not be processed. Please ensure Redis is running.');
        isEmailQueueReady = false;
    }
};

// Initialize queue on module load
initializeEmailQueue();

// Export with ready status
export { emailQueue, emailWorker, isEmailQueueReady, initializeEmailQueue };
