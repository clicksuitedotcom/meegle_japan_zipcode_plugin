import React, { useState, useEffect } from 'react';

const API_URL = 'https://zipcloud.ibsnet.co.jp/api/search';

interface AddressResult {
  postalCode: string;
  prefecture: string;
  city: string;
  town: string;
  prefectureKana?: string;
  cityKana?: string;
  townKana?: string;
  fullAddress: string;
}

const App: React.FC<{
  value?: string;
  onChange?: (value: string) => void;
  workItemData?: any;
}> = ({ value = '', onChange, workItemData }) => {
  const [postalCode, setPostalCode] = useState(value || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AddressResult | null>(null);

  useEffect(() => {
    if (value !== undefined) {
      try {
        const parsed = JSON.parse(value);
        if (parsed.postalCode) {
          setPostalCode(parsed.postalCode);
          setResult(parsed);
        }
      } catch (e) {
        setPostalCode(value);
      }
    }
  }, [value]);

  const lookupAddress = async () => {
    const code = postalCode.replace(/[-\s]/g, '');
    
    if (!code || code.length !== 7) {
      setError('7桁の郵便番号を入力してください');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}?zipcode=${code}`);
      const data = await response.json();
      
      if (data.status === 200 && data.results && data.results.length > 0) {
        const addr = data.results[0];
        const result: AddressResult = {
          postalCode: addr.zipcode,
          prefecture: addr.address1,
          city: addr.address2,
          town: addr.address3,
          prefectureKana: addr.kana1,
          cityKana: addr.kana2,
          townKana: addr.kana3,
          fullAddress: `${addr.address1}${addr.address2}${addr.address3}`
        };
        setResult(result);
        onChange?.(JSON.stringify(result));
      } else {
        setError('該当する住所が見つかりません');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError('検索に失敗しました: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPostalCode(val);
    setResult(null);
    setError('');
  };return (
<div style={{ padding: '0' }}>
<div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
<input
type="text"
value={postalCode}
onChange={handleInputChange}
placeholder="郵便番号を入力（7桁）"
maxLength={8}
style={{
flex: 1,
padding: '8px 12px',
border: '1px solid #ddd',
borderRadius: '4px',
fontSize: '14px',
outline: 'none',
height: '36px',
boxSizing: 'border-box',
}}
/>
<button
onClick={lookupAddress}
disabled={loading}
style={{
padding: '0 16px',
backgroundColor: loading ? '#ccc' : '#3370ff',
color: 'white',
border: 'none',
borderRadius: '4px',
fontSize: '14px',
cursor: loading ? 'not-allowed' : 'pointer',
fontWeight: 500,
height: '36px',
whiteSpace: 'nowrap',
}}
>
{loading ? '検索中...' : '住所検索'}
</button>
</div>  {error && (
    <div style={{ 
      color: '#ff4d4f', 
      fontSize: '13px', 
      padding: '8px 12px', 
      backgroundColor: '#fff2f0', 
      borderRadius: '4px', 
      marginTop: '12px' 
    }}>
      {error}
    </div>
  )}
  
  {result && (
    <div style={{ 
      marginTop: '12px',
      padding: '12px', 
      backgroundColor: '#f9f9f9', 
      borderRadius: '4px',
      border: '1px solid #e8e8e8'
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '8px', fontSize: '14px' }}>
        <div style={{ color: '#666' }}>都道府県</div>
        <div style={{ fontWeight: 500 }}>{result.prefecture}</div>
        
        <div style={{ color: '#666' }}>市区町村</div>
        <div style={{ fontWeight: 500 }}>{result.city}</div>
        
        <div style={{ color: '#666' }}>町名</div>
        <div style={{ fontWeight: 500 }}>{result.town}</div>
        
        <div style={{ color: '#666' }}>都道府県カナ</div>
        <div style={{ fontWeight: 500 }}>{result.prefectureKana || '-'}</div>
        
        <div style={{ color: '#666' }}>市区町村カナ</div>
        <div style={{ fontWeight: 500 }}>{result.cityKana || '-'}</div>
        
        <div style={{ color: '#666' }}>町名カナ</div>
        <div style={{ fontWeight: 500 }}>{result.townKana || '-'}</div>
      </div>
      
      <div style={{ 
        marginTop: '12px', 
        paddingTop: '12px', 
        borderTop: '1px solid #e8e8e8', 
        fontSize: '14px' 
      }}>
        <span style={{ color: '#666' }}>住所：</span>
        <span style={{ fontWeight: 500 }}>{result.fullAddress}</span>
      </div>
    </div>
  )}
</div>
);
};

export default App;
