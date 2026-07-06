const express = require('express');
const { nanoid } = require('nanoid');
const fs = require('fs');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());
const CAMINHO_BANCO = './db.json';

if (!fs.existsSync(CAMINHO_BANCO)) {
    fs.writeFileSync(CAMINHO_BANCO, JSON.stringify([]));
}

const BLACKLIST_SITES = ["xvideos.com", "pornhub.com", "bit.ly"];

function salvarUrls(listaAtualizada) {
    const textoParaSalvar = JSON.stringify(listaAtualizada, null, 2);
    fs.writeFileSync(CAMINHO_BANCO, textoParaSalvar);
}

function carregarUrls() {
    const textoDoJson = fs.readFileSync(CAMINHO_BANCO, 'utf-8');
    const listaUrls = JSON.parse(textoDoJson);
    return listaUrls;
}

function encurtarUrl(url) {
    const urls = carregarUrls();
    const urlEncurtada = { idOriginal: url, codigoCurto: nanoid(4), cliques: 0 };
    urls.push(urlEncurtada);
    salvarUrls(urls);
    console.log('Url encurtada: ', urlEncurtada.idOriginal, ' para ', urlEncurtada.codigoCurto);
    return urlEncurtada.codigoCurto;
}

app.get('/encurtar/:idoriginal', (req, res) => {
    const { idoriginal } = req.params;
    const linkMinusculo = idoriginal.toLowerCase();
    const linkProibido = BLACKLIST_SITES.some(term => linkMinusculo.includes(term));
    
    if (linkProibido) {
        return res.status(400).json({ erro: 'Link não permitido.' });
    }

    const codigo = encurtarUrl(idoriginal);
    res.json({ codigoCurto: codigo });
});

app.get('/:codigocurto', (req, res) => {
    const { codigocurto } = req.params;
    const urls = carregarUrls();
    const urlEncontrada = urls.find(u => u.codigoCurto === codigocurto);
    
    if (urlEncontrada) {
        urlEncontrada.cliques += 1;
        salvarUrls(urls);
        res.json({ idOriginal: urlEncontrada.idOriginal });
    } else {
        res.status(404).json({ erro: 'Url não encontrada.' });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('Rodando...');
});

