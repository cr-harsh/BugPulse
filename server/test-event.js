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
    'x-api-key': 'bp_live_34f64e028d14853abf2e47dee853ffacd74f5ca68a6d12f7'
  },
  body: JSON.stringify(payload)
})
  .then(res => {
    console.log('Status', res.status);
    return res.text();
  })
  .then(text => console.log('Response', text))
  .catch(err => console.error('Error', err));
