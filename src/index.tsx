import React, { useState, useEffect } from 'react';

const API_URL = 'https://japan-postal-code-api.cypress-hu.workers.dev/api/lookup';

const PostalCodeLookup: React.FC<{
  value?: string;
  onChange?: (value: string) => void;
  workItemData?: any;
}> = ({ value = '', onChange, workItemData }) => {
  const [postalCode, setPostalCode] = useState(value || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (value !== undefined) {
      setPostalCode(value);
    }
  }, [value]);

  const lookupAddress = async () => {
    const code = postalCode.replace(/[-\s]/g, '');
    
    if (!code || code.length !== 7) {
      setError('请输入7位邮编');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}?postcode=${code}`);
      const result = await response.json();

      if (result.success && result.data) {
        const addr = result.data;
        onChange?.(postalCode);
        alert('地址查询成功！\n\n都道府県: ' + addr.prefecture + '\n市区町村: ' + addr.city + '\n町域: ' + addr.town + '\n\n完整地址: ' + addr.fullAddress);
      } else {
        setError(result.message || '未找到对应地址');
      }
    } catch (err) {
      setError('查询失败');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setPostalCode(val);
    onChange?.(val);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <input
        type="text"
        value={postalCode}
        onChange={handleInputChange}
        placeholder="请输入7位邮编"
        maxLength={8}
        style={{ flex: 1, padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }}
      />
      <button
        onClick={lookupAddress}
        disabled={loading}
        style={{ padding: '8px 16px', backgroundColor: loading ? '#ccc' : '#3370ff', color: 'white', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' }}
      >
        {loading ? '查询中...' : '查询地址'}
      </button>
      {error && <span style={{ color: '#ff4d4f', fontSize: '12px' }}>{error}</span>}
    </div>
  );
};

export default PostalCodeLookup;
