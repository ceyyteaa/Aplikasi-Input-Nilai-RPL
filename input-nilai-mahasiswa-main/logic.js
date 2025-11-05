// logic.js (Controller untuk kedua halaman)
import { db, collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from "./firebase-config.js";

/* -------------------------
   Global Config & DOM References
   ------------------------- */
const COLLECTION_NAME = "mahasiswa";
const alertPlaceholder = document.getElementById("alert-placeholder");

// Input References (Hanya ada di index.html)
const nimInput = document.getElementById("nim");
const namaInput = document.getElementById("nama");
const mataKuliahInput = document.getElementById("mataKuliah");
const nilaiInput = document.getElementById("nilai");
const btnSimpan = document.getElementById("btnSimpan");
const btnReset = document.getElementById("btnReset");

// Tabel References (Hanya ada di data.html)
const tbodyNilai = document.getElementById("tbodyNilai");
const loadingText = document.getElementById("loadingText");
const btnRefresh = document.getElementById("btnRefresh");

// Modal Edit References (Hanya ada di data.html)
const editModalEl = document.getElementById('editModal');
let editModal = null; // Akan diinisialisasi jika elemen ditemukan
const editDocIdInput = document.getElementById('editDocId');
const editNimInput = document.getElementById('editNim');
const editNamaInput = document.getElementById('editNama');
const editMataKuliahInput = document.getElementById('editMataKuliah');
const editNilaiInput = document.getElementById('editNilai');
const btnUpdateData = document.getElementById('btnUpdateData');


/* -------------------------
   Alert/Utility Functions
   ------------------------- */
function tampilkanAlert(type, text, timeout = 3500) {
    if (!alertPlaceholder) return; // Guard: pastikan alertPlaceholder ada
    
    alertPlaceholder.innerHTML = ""; 
    alertPlaceholder.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${text}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    if (timeout > 0) {
        setTimeout(() => {
        alertPlaceholder.innerHTML = "";
        }, timeout);
    }
}

function validasiInput(nim, nama, mataKuliah, nilai) {
    if (!nim || !/^\d+$/.test(nim)) return { ok: false, message: "NIM wajib diisi dan harus angka." };
    if (!nama) return { ok: false, message: "Nama wajib diisi." };
    if (!mataKuliah) return { ok: false, message: "Mata Kuliah wajib diisi." };
    
    const n = Number(nilai);
    if (nilai === "" || isNaN(n) || n < 0 || n > 100) return { ok: false, message: "Nilai harus angka antara 0 - 100." };
    return { ok: true, message: "Valid" };
}

/* -------------------------
   CRUD: CREATE (Simpan Data - Hanya di index.html)
   ------------------------- */
async function simpanData() {
    const v = validasiInput(nimInput.value.trim(), namaInput.value.trim(), mataKuliahInput.value.trim(), nilaiInput.value.trim());
    if (!v.ok) {
        tampilkanAlert("danger", v.message);
        return;
    }
    const data = {
        nim: nimInput.value.trim(),
        nama: namaInput.value.trim(),
        mataKuliah: mataKuliahInput.value.trim(),
        nilai: Number(nilaiInput.value.trim()),
        createdAt: new Date().toISOString()
    };

    try {
        btnSimpan.disabled = true;
        btnSimpan.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Menyimpan...';
        await addDoc(collection(db, COLLECTION_NAME), data);

        tampilkanAlert("success", "✅ Data berhasil disimpan! Silakan cek Daftar Nilai.");
        document.getElementById("nilaiForm").reset();
    } catch (err) {
        console.error("Error menyimpan data: ", err);
        tampilkanAlert("danger", "Terjadi kesalahan saat menyimpan data. Cek console.");
    } finally {
        btnSimpan.disabled = false;
        btnSimpan.innerHTML = "💾 Simpan Nilai";
    }
}

/* -------------------------
   CRUD: READ (Load Data - Hanya di data.html)
   ------------------------- */
async function loadData() {
    if (!tbodyNilai) return; // Guard: hanya dijalankan di data.html
    
    try {
        loadingText.textContent = "Memuat data dari Firebase...";
        tbodyNilai.innerHTML = "";

        const snapshot = await getDocs(collection(db, COLLECTION_NAME));
        
        if (snapshot.empty) {
            tbodyNilai.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Belum ada data</td></tr>`;
            loadingText.textContent = "";
            return;
        }

        let i = 0;
        snapshot.forEach(doc => {
            const d = doc.data();
            const docId = doc.id;
            i++;
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${i}</td>
                <td>${escapeHtml(d.nim ?? "")}</td>
                <td>${escapeHtml(d.nama ?? "")}</td>
                <td>${escapeHtml(d.mataKuliah ?? "")}</td>
                <td>${escapeHtml(String(d.nilai ?? ""))}</td>
                <td>
                    <button class="btn btn-sm btn-info text-white me-2" onclick="window.openEditModal('${docId}', '${d.nim}', '${d.nama}', '${d.mataKuliah}', ${d.nilai})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="window.deleteData('${docId}')">Hapus</button>
                </td>
            `;
            tbodyNilai.appendChild(tr);
        });

        loadingText.textContent = `Menampilkan ${i} entri.`;
    } catch (err) {
        console.error("Error memuat data: ", err);
        tampilkanAlert("danger", "Gagal memuat data. Cek koneksi Firebase di console.");
        loadingText.textContent = "";
    }
}

/* -------------------------
   CRUD: UPDATE & DELETE (Fungsi Global)
   ------------------------- */
window.openEditModal = (docId, nim, nama, mataKuliah, nilai) => {
    if (!editModal) return; // Pastikan modal sudah diinisialisasi
    editDocIdInput.value = docId;
    editNimInput.value = nim;
    editNamaInput.value = nama;
    editMataKuliahInput.value = mataKuliah;
    editNilaiInput.value = nilai;
    editModal.show();
};

async function updateData() {
    const docId = editDocIdInput.value;
    const nim = editNimInput.value.trim(); 
    const nama = editNamaInput.value.trim();
    const mataKuliah = editMataKuliahInput.value.trim();
    const nilai = editNilaiInput.value.trim();
    
    const v = validasiInput(nim, nama, mataKuliah, nilai); 
    if (!v.ok) {
        tampilkanAlert("danger", "Gagal Update: " + v.message);
        return;
    }
    
    try {
        btnUpdateData.disabled = true;
        btnUpdateData.textContent = 'Memperbarui...';
        
        const docRef = doc(db, COLLECTION_NAME, docId);
        await updateDoc(docRef, {
            nama: nama,
            mataKuliah: mataKuliah,
            nilai: Number(nilai),
            updatedAt: new Date().toISOString()
        });

        editModal.hide();
        tampilkanAlert("success", "✅ Data berhasil diperbarui!");
        await loadData();
        
    } catch (err) {
        console.error("Error memperbarui data: ", err);
        tampilkanAlert("danger", "Gagal memperbarui data. Cek console.");
    } finally {
        btnUpdateData.disabled = false;
        btnUpdateData.textContent = "Simpan Perubahan";
    }
}

window.deleteData = async (docId) => {
    if (!confirm("Anda yakin ingin menghapus data ini? Aksi ini tidak dapat dibatalkan.")) { return; }
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, docId));
        tampilkanAlert("success", "🗑️ Data berhasil dihapus!");
        await loadData();
    } catch (err) {
        console.error("Error menghapus data: ", err);
        tampilkanAlert("danger", "Gagal menghapus data. Cek console.");
    }
}

/* -------------------------
   Utility: escapeHtml
   ------------------------- */
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* -------------------------
   Event bindings & inisialisasi
   ------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    // Inisialisasi event untuk index.html
    if (btnSimpan) {
        btnSimpan.addEventListener("click", (e) => {
            e.preventDefault();
            simpanData();
        });
        // Nonaktifkan btnTampilkan/btnReset karena sudah ada di navigasi dan form
        if(document.getElementById("btnTampilkan")) document.getElementById("btnTampilkan").remove();
    }

    // Inisialisasi event dan data untuk data.html
    if (tbodyNilai) {
        // Inisialisasi modal edit jika ada
        if(editModalEl) editModal = new bootstrap.Modal(editModalEl, {});
        if (btnUpdateData) btnUpdateData.addEventListener("click", updateData);
        if (btnRefresh) btnRefresh.addEventListener("click", loadData);
        
        loadData(); // Muat data saat data.html dibuka
    }
});