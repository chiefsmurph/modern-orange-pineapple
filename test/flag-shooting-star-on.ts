// Imported FIRST by a test that needs the Shooting Star preview switch on: ES imports run in order, so the
// variable is set before lib/places.ts (which reads it when it loads) is evaluated.
process.env.MOP_SHOOTING_STAR = "1";
