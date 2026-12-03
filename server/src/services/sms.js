// SMS via Semaphore (https://semaphore.co) - popular in the Philippines.
// If SMS_API_KEY is empty, the message is just printed in the terminal (simulated).
async function sendSms(number, message) {
  if (!number) return 'skipped';
  const key = process.env.SMS_API_KEY;
  if (!key) {
    console.log(`[SMS SIMULATED] to ${number}: ${message}`);
    return 'simulated';
  }
  try {
    const body = new URLSearchParams({
      apikey: key,
      number,
      message,
      sendername: process.env.SMS_SENDER_NAME || 'SEMAPHORE'
    });
    const r = await fetch('https://api.semaphore.co/api/v4/messages', { method: 'POST', body });
    return r.ok ? 'sent' : 'failed';
  } catch (e) {
    console.error('SMS error:', e.message);
    return 'failed';
  }
}

module.exports = { sendSms };
