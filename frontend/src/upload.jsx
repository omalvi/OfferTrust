
import { useState } from 'react';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async () => {
    if (!file) {
      setError('Please select an offer letter first.');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    const formData = new FormData();
    formData.append('document', file);

    try {
      const response = await fetch(
        'http://localhost:5000/api/upload/offer',
        { method: 'POST', body: formData }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }

      setResult(data.extractedText || 'No readable text found.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: '#0b0d12',
      color: 'white',
      padding: '30px',
      borderRadius: '16px',
      margin: '25px 0'
    }}>
      <h2>Offer Letter Verification</h2>
      <p style={{ color: '#999' }}>
        Upload your PDF or image for automatic text extraction.
      </p>

      <input
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={e => setFile(e.target.files[0])}
      />

      <p>{file ? file.name : 'No document selected'}</p>

      <button
        onClick={handleUpload}
        disabled={loading}
        style={{
          background: '#6675f5',
          color: 'white',
          padding: '12px 25px',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer'
        }}
      >
        {loading ? 'Processing...' : 'Upload & Extract Text'}
      </button>

      {error && <p style={{ color: '#ff7777' }}>{error}</p>}

      {result && (
        <div style={{
          background: '#191d27',
          padding: '20px',
          marginTop: '20px',
          borderRadius: '10px'
        }}>
          <h3>Extracted Text</h3>
          <pre style={{
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere'
          }}>{result}</pre>
        </div>
      )}
    </div>
  );
}
