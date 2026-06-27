import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { savedUserId } = await req.json();
  if (!savedUserId) {
    return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();
  const userId = session.user.id;

  await db.collection("saves").updateOne(
    { userId, savedUserId },
    { $set: { userId, savedUserId, createdAt: new Date() } },
    { upsert: true }
  );

  return NextResponse.json({ success: true });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = await clientPromise;
  const db = client.db();
  const userId = session.user.id;

  const saves = await db.collection("saves").find({ userId }).toArray();
  const savedUserIds = saves.map(s => {
    try {
      return new ObjectId(s.savedUserId);
    } catch {
      return null;
    }
  }).filter(Boolean) as ObjectId[];

  const users = await db.collection("users").find({ _id: { $in: savedUserIds } }).toArray();
  const result = users.map(u => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email
  }));

  return NextResponse.json(result);
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const savedUserId = url.searchParams.get("savedUserId");
  if (!savedUserId) {
    return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();
  const userId = session.user.id;

  await db.collection("saves").deleteOne({ userId, savedUserId });

  return NextResponse.json({ success: true });
}
