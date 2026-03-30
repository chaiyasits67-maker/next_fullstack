import { NextResponse } from "next/server";
import { mysqlPool } from "@/utils/db";

// แนะนำให้ทำแบบนี้ในไฟล์ db.js: const db = mysqlPool.promise();
const db = mysqlPool.promise();

// GET /api/attractions/:id
export async function GET(_request, { params }) {
  try {
    const { id } = await params; // ใส่ await เพื่อรองรับ Next.js รุ่นใหม่
    const [rows] = await db.query(`SELECT * FROM attractions WHERE id = ?`, [id]);

    if (rows.length === 0) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// PUT /api/attractions/:id
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, detail, coverimage, latitude, longitude } = body;

    // Validation เบื้องต้น
    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const [result] = await db.query(
      `UPDATE attractions SET name = ?, detail = ?, coverimage = ?, latitude = ?, longitude = ? WHERE id = ?`,
      [name, detail ?? "", coverimage ?? null, latitude ?? null, longitude ?? null, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ id, name, detail, coverimage, latitude, longitude });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// DELETE /api/attractions/:id
export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    // ลดขั้นตอนการ SELECT เช็กก่อนได้ โดยการดูจาก affectedRows หลังลบเลย
    const [result] = await db.query(`DELETE FROM attractions WHERE id = ?`, [id]);
    
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}