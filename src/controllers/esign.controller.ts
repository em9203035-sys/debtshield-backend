import type { Request, Response } from "express";
import { z } from "zod";
import {
  createSignatureRequest,
  getSigningRequestByToken,
  signContractByToken
} from "../services/esign.service.js";

export async function postSignatureRequest(req: Request, res: Response) {
  const body = z.object({
    contract_id: z.string().uuid(),
    signer_name: z.string().min(1),
    signer_email: z.string().email(),
    signer_role: z.string().nullable().optional()
  }).parse(req.body);

  const result = await createSignatureRequest({
    ...body,
    actor_user_id: req.auth?.userId ?? null,
    actor_role: req.auth?.role ?? null
  });

  res.status(201).json(result);
}

export async function getSigningRequest(req: Request, res: Response) {
  const token = z.string().min(1).parse(req.params.token);
  const result = await getSigningRequestByToken(token);
  res.json(result);
}

export async function postSignContract(req: Request, res: Response) {
  const token = z.string().min(1).parse(req.params.token);

  const result = await signContractByToken({
    rawToken: token,
    ip_address: req.ip,
    user_agent: req.get("user-agent") ?? null
  });

  res.json(result);
}
