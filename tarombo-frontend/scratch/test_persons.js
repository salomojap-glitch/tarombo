import axios from 'axios';

async function checkAllPersons() {
  try {
    const loginRes = await axios.post('https://tarombo-service.nusantara45.my.id/api/v1/auth/login', {
      email: 'admin@tarombo.nusantara',
      password: 'adminTarombo123'
    });
    const token = loginRes.data.data.token;

    const res = await axios.get('https://tarombo-service.nusantara45.my.id/api/v1/persons/?limit=100', {
      headers: { Authorization: `Bearer ${token}` }
    });

    // Check the structure of the response
    const payload = res.data.data ? res.data.data : res.data;
    const persons = payload.items ? payload.items : payload;
    
    if (!Array.isArray(persons)) {
        console.log("Could not find array of persons in response:", res.data);
        return;
    }

    console.log(`Found ${persons.length} persons.`);
    
    let maxGen = 0;
    for (const p of persons) {
      if (p.generation > maxGen) maxGen = p.generation;
    }
    console.log("Max generation attribute found in persons:", maxGen);
    
    // Check if anyone has generation 5 or higher
    const deepPersons = persons.filter(p => p.generation >= 5);
    console.log("Persons in gen 5 or higher:", deepPersons.map(p => `${p.name} (Gen ${p.generation}, Father: ${p.father_id})`));

  } catch (err) {
    console.error("Error:", err.response ? err.response.data : err.message);
  }
}

checkAllPersons();
