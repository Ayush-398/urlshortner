import "./env-loader.ts";
import express from 'express';
import { nanoid } from 'nanoid';
import supabase from './supabase.ts';

const app = express();
app.use(express.json());
const port = 3000;


app.post('/short', async (req, res) => {
  const { originalUrl } = req.body;
  const code = nanoid(8);
  const { data, error } = await supabase.from('register').insert({
    code, original_url: originalUrl 
  }).select().single();

  if (error && error.code === '23505') {
    
    const newCode = nanoid(8);
    const { data: newData, error: newError } = await supabase.from('register').insert({
      code: newCode, original_url: originalUrl 
    }).select().single();

    if (newError) {
      res.status(500).json({ error: newError.message });
    } else {
      res.json({ shortUrl: `http://localhost:${port}/${newCode}` });
    }
  } else if (error) {
    res.status(500).json({ error: error.message });
  } else {
    res.json({ shortUrl: `http://localhost:${port}/${code}` });
  }
}); 


app.get('/:code', async (req, res) => {
  const { code } = req.params;
  const {data,error} = await supabase.from('register').select('original_url').eq('code', code).single();
  if(error){
    res.status(404).json({error: 'URL not found'});
  }else{
    res.redirect(301,data.original_url);
  }
});



app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});