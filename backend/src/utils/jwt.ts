import jwt from "jsonwebtoken";

export const ACCESS_SECRET = "access_secret_key";
export const REFRESH_SECRET = "refresh_secret_key";

export const generateAccessToken = (userId: number) => {
  return jwt.sign({ userId }, ACCESS_SECRET, {
    expiresIn: "15m",
  });
};

export const generateRefreshToken = (userId: number) => {
  return jwt.sign({ userId }, REFRESH_SECRET, {
    expiresIn: "7d",
  });
};