import express, {Application} from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes';
import noteRoutes from './routes/note.routes';
import { errorHandler } from './middleware/error.middleware';
import db from './models/db';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(cookieParser());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);
app.use(errorHandler);

db.getConnection().then(() => {
    console.log('Database connected successfully');

    app.listen(process.env.PORT, () => {
    console.log(`Server is running on ${PORT}`);
});
}).catch((err) => {
    console.error('Database connection failed:', err);
});