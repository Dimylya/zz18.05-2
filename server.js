import express from 'express';
//для хеширования пароля
import bcrypt from 'bcrypt';
//для создания токена доступа
import jwt from 'jsonwebtoken'

const app = express();

const SECRET_KEY = 'secret)'

const users = [];

app.use(express.json());

app.post('/api/register', async (req, res) =>{
    const {username, password} = req.body;
    const hashedPassword = await bcrypt.hash(password, 10)

    users.push( { id: users.length + 1, username, password: hashedPassword } );
    res.status(201).json({message: 'Пользователь создан' + username})
})

app.post('/api/login', async (req, res) =>{
    const {username, password} = req.body;
    const user = users.find(user => user.username === username);
    if(!user) return res.status(401).json({error: 'Неверный логин ил пароль'});
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if(!isPasswordValid) return res.status(401).json({error: 'Неверный логин или пароль'});

    //авторизован

    const token = jwt.sign(
        {userId: user.id, username: user.username},
        SECRET_KEY,
        {expiresIn: '1h'}
    );
    
    res.json({token})
})

const authJWT = (req, res, next) =>{
    if(!req.headers.authorization) return res.status(401).json({error: "Нет доступа. Не авторизован!"});
    const token = req.headers.authorization.split(' ')[1];
    
    jwt.verify(token, SECRET_KEY, (err, decoded)=>{
        if (err) return res.status(403).json({error: "Токен не действителен!"});
        req.user = decoded;
        next();
    })
}

app.get('/api/profile', async (req, res) =>{
    res.json({
        message: "Это защищеные данные",
        user: req.user
    })
})

app.listen(3000, console.log('Сервер запущен, порт: 3000'))