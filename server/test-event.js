// Using built-in fetch, no import needed

const payload = {
  message: 'Test error',
  errorType: 'Error',
  stackTrace: 'stack',
  url: 'http://localhost',
  environment: 'production',
  userAgent: 'test',
  timestamp: new Date().toISOString(),
  metadata: {}
};

fetch('http://localhost:5000/api/events', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': 'bp_live_c63cfcfcff52931f6d7a1f16698a576a68ab31c55108e148'
  },
  body: JSON.stringify(payload)
})
  .then(res => {
    console.log('Status', res.status);
    return res.text();
  })
  .then(text => console.log('Response', text))
  .catch(err => console.error('Error', err));
