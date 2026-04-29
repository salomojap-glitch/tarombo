import axios from 'axios';

async function testFetch() {
  try {
    const loginRes = await axios.post('https://tarombo-service.nusantara45.my.id/api/v1/auth/login', {
      email: 'admin@tarombo.nusantara',
      password: 'adminTarombo123'
    });
    const token = loginRes.data.data.token;
    console.log("Got token:", token.substring(0, 10) + "...");

    const rootId = '01KQA6E12Q4BZNERC3M2VW38TV'; 
    const treeRes = await axios.get(`https://tarombo-service.nusantara45.my.id/api/v1/persons/${rootId}/family-tree?depth=8`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = treeRes.data.data;
    
    function getDepth(node, currentDepth) {
      if (!node.children || node.children.length === 0) return currentDepth;
      let max = currentDepth;
      for (const child of node.children) {
        max = Math.max(max, getDepth(child, currentDepth + 1));
      }
      return max;
    }

    const maxDepth = getDepth(data, 1);
    console.log("Max generations returned by API for depth=8:", maxDepth);

    const treeRes2 = await axios.get(`https://tarombo-service.nusantara45.my.id/api/v1/persons/${rootId}/family-tree?depth=10`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Max generations returned by API for depth=10:", getDepth(treeRes2.data.data, 1));

  } catch (err) {
    console.error("Error:", err.response ? err.response.data : err.message);
  }
}

testFetch();
