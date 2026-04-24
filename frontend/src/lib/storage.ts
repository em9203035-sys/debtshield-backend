import { apiPost } from "./api";

export async function uploadContractFile(file: File) {
  const signed = await apiPost<{
    file_path: string;
    token: string;
    path: string;
  }>("/api/storage/signed-upload-url", {
    file_name: file.name
  });

  const uploadUrl = signed.token
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/upload/sign/contracts/${signed.path}?token=${signed.token}`
    : null;

  if (!uploadUrl) {
    throw new Error("Missing signed upload URL information");
  }

  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "application/octet-stream"
    },
    body: file
  });

  if (!uploadResponse.ok) {
    throw new Error("Failed to upload file");
  }

  return {
    file_path: signed.file_path
  };
}
