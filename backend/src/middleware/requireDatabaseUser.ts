import type { RequestHandler } from "express";
import { User } from "../models/index.js";

export const requireDatabaseUser: RequestHandler = async (
  _request,
  response,
  next,
) => {
  const firebaseUser = response.locals.firebaseUser;

  if (!firebaseUser?.uid) {
    response.status(401).json({
      error: "Authentication is required.",
    });
    return;
  }

  try {
    const [user] = await User.findOrCreate({
      where: {
        firebaseUid: firebaseUser.uid,
      },
      defaults: {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
      },
    });

    response.locals.databaseUser = user;

    next();
  } catch (error) {
    console.error(error);

    response.status(500).json({
      error: "Failed to load user account.",
    });
  }
};