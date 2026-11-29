import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Swipe from "../models/Swipe.js";
import Match from "../models/Match.js";
import { makePairKey } from "../utils/match.js";

const profiles = [
  ["Aarav", 24, "Mumbai", "Coffee, code and weekend hikes.", ["Technology","Travel","Coffee"]],
  ["Meera", 23, "Delhi", "Collecting memories, playlists and bookstores.", ["Books","Music","Travel"]],
  ["Kabir", 25, "Bengaluru", "Building products and finding great food.", ["Startups","Food","Fitness"]],
  ["Ananya", 22, "Pune", "Artist on weekdays, explorer on weekends.", ["Art","Photography","Nature"]],
  ["Ishaan", 26, "Hyderabad", "Football, films and filter coffee.", ["Football","Movies","Coffee"]],
  ["Sara", 24, "Jaipur", "Always planning the next little adventure.", ["Travel","Fashion","Cooking"]],
  ["Rohan", 23, "Gurugram", "Frontend developer with a soft spot for dogs.", ["Technology","Dogs","Gaming"]],
  ["Diya", 22, "Chennai", "Dancer, foodie and sunset enthusiast.", ["Dance","Food","Music"]],
  ["Vivaan", 27, "Mumbai", "Running early, laughing often.", ["Running","Fitness","Comedy"]],
  ["Aisha", 25, "Kolkata", "Poetry, plants and long conversations.", ["Poetry","Plants","Books"]],
  ["Aditya", 24, "Noida", "Curious about everything; expert at nothing.", ["Science","Travel","Gaming"]],
  ["Tara", 23, "Delhi", "Designing things and discovering places.", ["Design","Art","Coffee"]],
  ["Reyansh", 26, "Indore", "Cricket fan and amateur chef.", ["Cricket","Cooking","Movies"]],
  ["Nisha", 24, "Bengaluru", "Making ordinary days feel special.", ["Photography","Food","Nature"]],
  ["Arjun", 25, "Pune", "Mountains over malls, always.", ["Hiking","Travel","Fitness"]],
  ["Maya", 22, "Mumbai", "Music is my favourite language.", ["Music","Concerts","Dance"]],
  ["Dev", 27, "Gurugram", "Product thinker, weekend cyclist.", ["Cycling","Technology","Coffee"]],
  ["Ira", 23, "Ahmedabad", "Sketchbooks and spontaneous road trips.", ["Art","Travel","Books"]],
  ["Kian", 24, "Delhi", "Into indie music and street food.", ["Music","Food","Photography"]],
  ["Sana", 26, "Hyderabad", "Learning something new every day.", ["Learning","Yoga","Travel"]],
  ["Neil", 23, "Chandigarh", "Basketball, brunch and bad puns.", ["Basketball","Food","Comedy"]],
  ["Pihu", 22, "Jaipur", "A little introvert, a lot curious.", ["Books","Art","Nature"]],
  ["Dhruv", 25, "Mumbai", "Films, fitness and finding balance.", ["Movies","Fitness","Cooking"]],
  ["Kiara", 24, "Bengaluru", "Minimalist by day, dancer by night.", ["Dance","Design","Travel"]],
  ["Manav", 26, "Noida", "Building software and chasing sunsets.", ["Technology","Running","Photography"]],
  ["Zoya", 23, "Kochi", "Ocean air and old songs.", ["Beach","Music","Travel"]],
  ["Atharv", 24, "Pune", "Chess player, curious mind.", ["Chess","Technology","Books"]],
  ["Riya", 25, "Delhi", "Food trails are my love language.", ["Food","Travel","Coffee"]],
  ["Sam", 27, "Goa", "Surf, sun and slow mornings.", ["Surfing","Nature","Fitness"]],
  ["Lavanya", 22, "Chennai", "Making playlists for every mood.", ["Music","Photography","Books"]],
  ["Omar", 25, "Lucknow", "Good conversations over good chai.", ["Food","History","Movies"]],
  ["Avni", 24, "Gurugram", "Curious creator and dog person.", ["Design","Dogs","Travel"]]
];

const photoFor = (seed) => `https://i.pravatar.cc/600?img=${seed}`;

try {
  await connectDB();
  await Promise.all([Swipe.deleteMany({}), Match.deleteMany({}), User.deleteMany({})]);

  const [demoUser] = await User.create([{
    name: "Alex Morgan",
    age: 24,
    photo: photoFor(12),
    bio: "Here to meet interesting people and discover new connections.",
    city: "Gurugram",
    interests: ["Technology", "Music", "Travel"],
    isDemoUser: true
  }]);

  const docs = profiles.map(([name, age, city, bio, interests], index) => ({
    name, age, city, bio, interests, photo: photoFor(index + 1), isDemoUser: false
  }));
  const inserted = await User.insertMany(docs);

  // Seed incoming likes on the demo user. These are intentionally not exposed by /feed.
  const incomingLikers = inserted.slice(0, 5);
  await Swipe.insertMany(incomingLikers.map(profile => ({
    userId: profile._id,
    targetUserId: demoUser._id,
    action: "like"
  })));

  // Seed one mutual match so the Matches screen is populated on first launch.
  const mutualProfile = inserted[5];
  await Swipe.create({ userId: demoUser._id, targetUserId: mutualProfile._id, action: "like" });
  await Match.create({
    users: [demoUser._id, mutualProfile._id].sort((a, b) => String(a).localeCompare(String(b))),
    pairKey: makePairKey(demoUser._id, mutualProfile._id)
  });

  console.log(`Seeded demo user and ${inserted.length} profiles.`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
