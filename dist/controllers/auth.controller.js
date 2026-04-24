import { createUser, loginUser } from "../services/auth.service.js";
export async function postBootstrap(req, res) {
    const { email, full_name, password, role } = req.body;
    const user = await createUser({ email, full_name, password, role });
    res.status(201).json({ success: true, data: user });
}
export async function postLogin(req, res) {
    const { email, password } = req.body;
    const session = await loginUser(email, password);
    res.status(200).json({ success: true, data: session });
}
