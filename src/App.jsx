import React, { useState, useEffect } from 'react';

export default function App() {
  const [csvLinks, setCsvLinks] = useState('');
  const [tabs, setTabs] = useState([]);
  const [activeTab, setActiveTab] = useState('');
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [prompts, setPrompts] = useState([]);

  async function fetchCSV(url) {
    const res = await fetch(url);
    const text = await res.text();
    const rows = text.split('\n').map(r => r.split(','));
    const data = rows.slice(1).map(r => ({ category: r[0], prompt: r[1] }));
    return data;
  }

  useEffect(() => {
    if (!csvLinks) return;
    const urls = csvLinks.split('\n').map(u => u.trim()).filter(Boolean);
    Promise.all(urls.map(fetchCSV)).then(allData => {
      setTabs(urls.map((u, i) => `Fane ${i+1}`));
      setActiveTab(`Fane 1`);
      setCategories([...new Set(allData[0].map(d => d.category))]);
      setPrompts(allData);
    });
  }, [csvLinks]);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Prompt Vault v3</h1>
      <textarea
        rows="4"
        cols="80"
        placeholder="Indsæt ét eller flere CSV-links (én pr. linje)"
        value={csvLinks}
        onChange={(e) => setCsvLinks(e.target.value)}
      />
      <div>
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              const index = parseInt(tab.split(' ')[1]) - 1;
              setCategories([...new Set(prompts[index].map(d => d.category))]);
              setActiveCategory('');
            }}
            style={{ fontWeight: activeTab === tab ? 'bold' : 'normal' }}
          >
            {tab}
          </button>
        ))}
      </div>
      <div>
        <select onChange={(e) => setActiveCategory(e.target.value)}>
          <option value="">Vælg kategori</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div style={{ marginTop: '20px' }}>
        {activeCategory && prompts[tabs.indexOf(activeTab)]
          .filter(p => p.category === activeCategory)
          .map((p, i) => (
            <div key={i} style={{ border: '1px solid #ccc', margin: '5px', padding: '5px' }}>
              <pre>{p.prompt}</pre>
              <button onClick={() => navigator.clipboard.writeText(p.prompt)}>Kopiér</button>
            </div>
          ))
        }
      </div>
    </div>
  );
}
