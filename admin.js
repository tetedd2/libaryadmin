// ===== Auth State =====
auth.onAuthStateChanged(user => {
    if (user && isAdminEmail(user.email)) {
        document.getElementById("authView").classList.add("hidden");
        document.getElementById("adminView").classList.remove("hidden");
        loadBooks();
        listenBorrows();
    } else {
        document.getElementById("authView").classList.remove("hidden");
        document.getElementById("adminView").classList.add("hidden");
    }
});

// ===== Login =====
document.getElementById("loginBtn").addEventListener("click", async() => {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        await auth.signInWithEmailAndPassword(email, password);
        if (!isAdminEmail(email)) {
            alert("❌ ไม่ใช่อีเมลแอดมิน");
            auth.signOut();
        }
    } catch (err) {
        alert("เข้าสู่ระบบไม่สำเร็จ: " + err.message);
    }
});

// ===== Logout =====
document.getElementById("logoutBtn").addEventListener("click", () => {
    auth.signOut();
});

// ===== เพิ่มหนังสือ =====
document.getElementById("addBookBtn").addEventListener("click", async() => {
    const title = document.getElementById("bookTitle").value;
    const category = document.getElementById("bookCategory").value;
    const cover = document.getElementById("bookCover").value;
    const desc = document.getElementById("bookDesc").value;

    if (!title || !category) {
        return alert("❌ กรุณากรอกชื่อและหมวดหมู่");
    }

    try {
        await db.collection("books").add({
            title,
            category,
            cover,
            desc,
            recommended: false,
            status: "available",
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        alert("✅ เพิ่มหนังสือสำเร็จ");
        document.getElementById("bookTitle").value = "";
        document.getElementById("bookCategory").value = "";
        document.getElementById("bookCover").value = "";
        document.getElementById("bookDesc").value = "";
    } catch (err) {
        alert("❌ เพิ่มหนังสือไม่สำเร็จ: " + err.message);
    }
});

// ===== โหลดหนังสือทั้งหมด =====
async function loadBooks() {
    const snap = await db.collection("books").orderBy("createdAt", "desc").get();
    const list = document.getElementById("bookList");
    list.innerHTML = "";

    snap.forEach(doc => {
        const b = doc.data();
        list.innerHTML += `
      <div class="row">
        <img src="${b.cover || "https://via.placeholder.com/60"}" width="60"/>
        <div>
          <b>${b.title}</b><br/>
          <small>${b.category}</small>
        </div>
        <button class="danger" onclick="deleteBook('${doc.id}')">ลบ</button>
      </div>
    `;
    });
}

// ===== ลบหนังสือ =====
async function deleteBook(id) {
    if (!confirm("ลบหนังสือเล่มนี้ใช่ไหม?")) return;
    try {
        await db.collection("books").doc(id).delete();
        alert("✅ ลบหนังสือแล้ว");
        loadBooks();
    } catch (err) {
        alert("❌ ลบไม่สำเร็จ: " + err.message);
    }
}

// ===== ฟังรายการยืมแบบ realtime =====
function listenBorrows() {
    const list = document.getElementById("borrowList");
    db.collection("borrows").orderBy("borrowedAt", "desc")
        .onSnapshot(async snap => {
            list.innerHTML = "";
            for (let doc of snap.docs) {
                const b = doc.data();
                const book = await db.collection("books").doc(b.bookId).get();
                const bookData = book.data();
                list.innerHTML += `
          <div class="row">
            <div>
              <b>${bookData ? bookData.title : "(หนังสือถูกลบ)"}</b><br/>
              👤 ${b.userId}<br/>
              📅 ยืม: ${b.borrowedAt?.toDate().toLocaleDateString()} → คืน: ${b.returnDate}
            </div>
          </div>
        `;
            }
        });
}