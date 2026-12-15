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
    const [user, created] = await User.findOrCreate({
      where: {
        firebaseUid: firebaseUser.uid,
      },
      defaults: {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
      },
    });

    if (!created) {
      if (
        firebaseUser.displayName &&
        user.displayName !== firebaseUser.displayName
      ) {
        user.displayName = firebaseUser.displayName;
      }

      if (
        firebaseUser.email &&
        user.email !== firebaseUser.email
      ) {
        user.email = firebaseUser.email;
      }

      if (user.changed()) {
        await user.save();
      }
    }

    response.locals.databaseUser = user;

    next();
  } catch (error) {
    console.error(error);

    response.status(500).json({
      error: "Failed to load user account.",
    });
  }
};