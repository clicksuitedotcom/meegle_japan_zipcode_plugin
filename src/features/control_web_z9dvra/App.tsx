import React, { useState, useEffect } from 'react';

const API_URL = 'https://japan-postal-code-api.cypress-hu.workers.dev/api/lookup';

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
  const [postalCode, setPostalCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AddressResult | null>(null);

  // 初始化：从保存的 value 中恢复数据
  useEffect(() => {
    if (value) {
      try {
        const parsed = JSON.parse(value);
        if (parsed.postalCode) {
          setPostalCode(parsed.postalCode);
          setResult(parsed);
        }
      } catch (e) {
        // 如果不是 JSON，可能是旧的纯邮编格式
        setPostalCode(value);
      }
    }
  }, [value]);

  // 查询地址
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
      const data = await response.json();
      
      if (data.success && data.data) {
        const addr = data.data;
        setResult(addr);
        // 保存完整的地址信息到控件值中（持久化）
        onChange?.(JSON.stringify(addr));
      } else {
        setError(data.message || '未找到对应地址');
      }
    } catch (err) {
      setError('查询失败: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setLoading(false);
    }
  };

  // 输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPostalCode(val);
    setResult(null);
    setError('');
  };

  // 按回车查询
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      lookupAddress();
    }
  };

  return (
    <div style={{ padding: '8px 0' }}>
      {/* 输入区域 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <input
          type="text"
          value={postalCode}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="输入7位邮编（如 1000014）"
          maxLength={8}
          style={{
            flex: 1,
            padding: '10px 12px',
            border: '1px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '14px',
            outline: 'none',
          }}
        />
        <button
          onClick={lookupAddress}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: loading ? '#ccc' : '#3370ff',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: 500,
          }}
        >
          {loading ? '查询中...' : '查询地址'}
        </button>
      </div>
      
      {/* 错误提示 */}
      {error && (
        <div style={{ 
          color: '#ff4d4f', 
          fontSize: '13px', 
          padding: '8px 12px',
          backgroundColor: '#fff2f0',
          borderRadius: '4px',
          marginBottom: '12px'
        }}>
          ⚠️ {error}
        </div>
      )}
      
      {/* 查询结果 */}
      {result && (
        <div style={{ 
          padding: '12px', 
          backgroundColor: '#f0f7ff', 
          borderRadius: '6px',
          border: '1px solid #d4e4ff'
        }}>
          <div style={{ fontSize: '13px', color: '#666', marginBottom: '8px' }}>
            ✅ 地址查询结果
          </div>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '80px 1fr',
            gap: '8px',
            fontSize: '14px'
          }}>
            <div style={{ color: '#666' }}>都道府県</div>
            <div style={{ fontWeight: 500 }}>{result.prefecture}</div>
            
            <div style={{ color: '#666' }}>市区町村</div>
            <div style={{ fontWeight: 500 }}>{result.city}</div>
            
            <div style={{ color: '#666' }}>町域</div>
            <div style={{ fontWeight: 500 }}>{result.town}</div>
          </div>
          
          <div style={{ 
            marginTop: '12px', 
            padding: '12px',
            borderTop: '1px dashed #d4e4ff',
            fontSize: '14px'
          }}>
            <span style={{ color: '#666' }}>完整地址：</span>
            <span style={{ fontWeight: 500, marginLeft: '8px' }}>
              {result.fullAddress}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
