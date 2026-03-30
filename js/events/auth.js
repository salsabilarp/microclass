// =============== AUTH EVENT LISTENERS ===============

// =============== FUNGSI SAVE SISWA LANGSUNG KE FIREBASE ===============
async function saveStudentToFirebase(studentData) {
    if (!window.firebaseDatabase) {
        console.warn('Firebase tidak tersedia, simpan ke localStorage');
        return store.create(studentData);
    }
    
    try {
        // Ambil data existing dari Firebase
        const snapshot = await window.firebaseDatabase.ref('microclass_data').once('value');
        let microclassData = snapshot.val() || [];
        
        // Pastikan dalam bentuk array
        if (!Array.isArray(microclassData)) {
            microclassData = [];
        }
        
        // Buat ID baru
        const newId = generateId();
        
        // Buat data siswa lengkap
        const newStudent = {
            id: newId,
            type: 'student',
            name: studentData.name,
            kelas: studentData.kelas,
            sekolah: studentData.sekolah,
            username: studentData.name, // username default = nama
            password: 'siswa123', // password default
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        // Tambahkan ke array
        microclassData.push(newStudent);
        
        // Simpan ke Firebase
        await window.firebaseDatabase.ref('microclass_data').set(microclassData);
        
        console.log('✅ Siswa disimpan ke Firebase:', newStudent);
        
        // Juga simpan ke store untuk konsistensi
        store.create(newStudent);
        
        return newStudent;
        
    } catch (error) {
        console.error('Error saving student to Firebase:', error);
        // Fallback ke store
        return store.create(studentData);
    }
}

// =============== FUNGSI CEK SISWA DI FIREBASE ===============
async function checkStudentInFirebase(nama, kelas, sekolah) {
    if (!window.firebaseDatabase) {
        // Fallback ke getStudents
        return getStudents().find(s => 
            s.name?.toLowerCase() === nama.toLowerCase() && 
            s.kelas === kelas && 
            s.sekolah?.toLowerCase() === sekolah.toLowerCase()
        );
    }
    
    try {
        const snapshot = await window.firebaseDatabase.ref('microclass_data').once('value');
        const microclassData = snapshot.val() || [];
        
        if (!Array.isArray(microclassData)) return null;
        
        return microclassData.find(item => 
            item.type === 'student' &&
            item.name?.toLowerCase() === nama.toLowerCase() && 
            item.kelas === kelas && 
            item.sekolah?.toLowerCase() === sekolah.toLowerCase()
        );
        
    } catch (error) {
        console.error('Error checking student:', error);
        return null;
    }
}

// =============== FUNGSI GET SISWA DARI FIREBASE ===============
async function getStudentsFromFirebase() {
    if (!window.firebaseDatabase) return getStudents();
    
    try {
        const snapshot = await window.firebaseDatabase.ref('microclass_data').once('value');
        const microclassData = snapshot.val() || [];
        
        if (!Array.isArray(microclassData)) return [];
        
        return microclassData.filter(item => item.type === 'student');
        
    } catch (error) {
        console.error('Error getting students:', error);
        return getStudents();
    }
}

// =============== AUTH EVENT LISTENERS ===============
function attachAuthEventListeners() {
    // Login tabs
    document.getElementById('tabGuru')?.addEventListener('click', () => {
        document.getElementById('formGuru')?.classList.remove('hidden');
        document.getElementById('formSiswa')?.classList.add('hidden');
        document.getElementById('tabGuru')?.classList.add('bg-white', 'shadow', 'text-purple-600');
        document.getElementById('tabGuru')?.classList.remove('text-gray-500');
        document.getElementById('tabSiswa')?.classList.remove('bg-white', 'shadow', 'text-green-600');
        document.getElementById('tabSiswa')?.classList.add('text-gray-500');
    });

    document.getElementById('tabSiswa')?.addEventListener('click', () => {
        document.getElementById('formSiswa')?.classList.remove('hidden');
        document.getElementById('formGuru')?.classList.add('hidden');
        document.getElementById('tabSiswa')?.classList.add('bg-white', 'shadow', 'text-green-600');
        document.getElementById('tabSiswa')?.classList.remove('text-gray-500');
        document.getElementById('tabGuru')?.classList.remove('bg-white', 'shadow', 'text-purple-600');
        document.getElementById('tabGuru')?.classList.add('text-gray-500');
    });

    // Teacher Login
    document.getElementById('loginGuru')?.addEventListener('click', () => {
        const nama = document.getElementById('guruNama')?.value.trim();
        const kode = document.getElementById('guruKode')?.value.trim();
        
        if (!nama || !kode) {
            showToast('Mohon isi semua field', 'error');
            return;
        }
        if (kode !== TEACHER_CODE) {
            showToast('Kode akses salah', 'error');
            return;
        }
        
        state.currentUser = { name: nama, role: 'teacher' };
        state.currentView = 'teacher';
        state.teacherSubView = 'dashboard';
        render();
        showToast(`Selamat datang, ${nama}!`);
    });

    // =============== STUDENT LOGIN YANG DIPERBAIKI ===============
    document.getElementById('loginSiswa')?.addEventListener('click', async () => {
        const nama = document.getElementById('siswaNama')?.value.trim();
        const kelas = document.getElementById('siswaKelas')?.value;
        const sekolah = document.getElementById('siswaSekolah')?.value.trim();
        
        if (!nama || !kelas || !sekolah) {
            showToast('Mohon isi semua field', 'error');
            return;
        }

        // Tampilkan loading
        const btn = document.getElementById('loginSiswa');
        const originalText = btn.innerHTML;
        btn.innerHTML = '⏳ Memproses...';
        btn.disabled = true;

        try {
            // Cek apakah siswa sudah ada di Firebase
            const existingStudent = await checkStudentInFirebase(nama, kelas, sekolah);
            
            if (existingStudent) {
                // Siswa sudah ada, langsung login
                state.currentUser = existingStudent;
                state.currentView = 'student';
                state.studentSubView = 'dashboard';
                render();
                showToast(`Selamat datang kembali, ${nama}!`);
                console.log('✅ Login siswa (existing):', existingStudent);
            } else {
                // Siswa baru, simpan ke Firebase
                const newStudent = await saveStudentToFirebase({
                    name: nama,
                    kelas: kelas,
                    sekolah: sekolah
                });
                
                if (newStudent) {
                    state.currentUser = newStudent;
                    state.currentView = 'student';
                    state.studentSubView = 'dashboard';
                    render();
                    showToast(`Selamat datang, ${nama}! Data Anda telah tersimpan.`);
                    console.log('✅ Registrasi siswa baru:', newStudent);
                } else {
                    showToast('Gagal menyimpan data siswa', 'error');
                }
            }
        } catch (error) {
            console.error('Error in student login:', error);
            showToast('Terjadi kesalahan, silakan coba lagi', 'error');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });

    // Logout
    const logout = () => {
        state.currentUser = null;
        state.currentView = 'login';
        render();
        showToast('Berhasil keluar');
    };

    document.getElementById('logoutTeacher')?.addEventListener('click', logout);
    document.getElementById('logoutTeacherMobile')?.addEventListener('click', logout);
    document.getElementById('logoutStudent')?.addEventListener('click', logout);
    document.getElementById('logoutStudentMobile')?.addEventListener('click', logout);
}

// =============== FUNGSI SYNC SISWA DARI SUBMISSIONS (PERBAIKI DATA) ===============
async function fixStudentDataFromSubmissions() {
    if (!window.firebaseDatabase) return { fixed: 0 };
    
    try {
        console.log('🔧 Memperbaiki data siswa dari submissions...');
        showToast('Memperbaiki data siswa...', 'info');
        
        // Ambil data dari submissions
        const submissionsSnap = await window.firebaseDatabase.ref('submissions').once('value');
        const allSubmissions = submissionsSnap.val() || {};
        
        // Kumpulkan data siswa dari submissions
        const studentsFromSubmissions = new Map();
        
        for (const [subId, submissions] of Object.entries(allSubmissions)) {
            for (const [submissionId, submission] of Object.entries(submissions)) {
                const studentId = submission.studentId;
                if (studentId && !studentsFromSubmissions.has(studentId)) {
                    studentsFromSubmissions.set(studentId, {
                        id: studentId,
                        name: submission.studentName,
                        kelas: submission.studentClass,
                        sekolah: submission.studentSchool,
                        username: submission.studentUsername || submission.studentName,
                        fromSubmission: true
                    });
                }
            }
        }
        
        // Ambil data siswa dari microclass_data
        const microclassSnap = await window.firebaseDatabase.ref('microclass_data').once('value');
        let microclassData = microclassSnap.val() || [];
        
        if (!Array.isArray(microclassData)) {
            microclassData = [];
        }
        
        let addedCount = 0;
        let updatedCount = 0;
        
        // Perbaiki data siswa yang kosong atau tambah yang belum ada
        for (const [studentId, submissionData] of studentsFromSubmissions) {
            const existingIndex = microclassData.findIndex(item => 
                item.id === studentId && item.type === 'student'
            );
            
            if (existingIndex !== -1) {
                const existing = microclassData[existingIndex];
                let needsUpdate = false;
                
                // Update jika kelas atau sekolah kosong
                if ((!existing.kelas || existing.kelas === '-') && submissionData.kelas) {
                    existing.kelas = submissionData.kelas;
                    needsUpdate = true;
                    console.log(`📝 Update kelas ${existing.name}: ${submissionData.kelas}`);
                }
                
                if ((!existing.sekolah || existing.sekolah === '-') && submissionData.sekolah) {
                    existing.sekolah = submissionData.sekolah;
                    needsUpdate = true;
                    console.log(`📝 Update sekolah ${existing.name}: ${submissionData.sekolah}`);
                }
                
                if (needsUpdate) {
                    existing.updatedAt = new Date().toISOString();
                    microclassData[existingIndex] = existing;
                    updatedCount++;
                }
            } else {
                // Siswa belum ada di microclass_data, tambahkan
                microclassData.push({
                    id: studentId,
                    type: 'student',
                    name: submissionData.name,
                    kelas: submissionData.kelas || '-',
                    sekolah: submissionData.sekolah || '-',
                    username: submissionData.username || submissionData.name,
                    password: 'siswa123',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    fromSubmission: true
                });
                addedCount++;
                console.log(`✅ Menambahkan siswa baru: ${submissionData.name}`);
            }
        }
        
        // Simpan kembali ke Firebase
        await window.firebaseDatabase.ref('microclass_data').set(microclassData);
        
        const message = `✅ Selesai: ${addedCount} siswa ditambahkan, ${updatedCount} diperbarui`;
        console.log(message);
        showToast(message, 'success');
        
        return { added: addedCount, updated: updatedCount, total: studentsFromSubmissions.size };
        
    } catch (error) {
        console.error('Error fixing student data:', error);
        showToast('Gagal memperbaiki data: ' + error.message, 'error');
        return { error: error.message };
    }
}

// =============== FUNGSI SYNC SEMUA SISWA DARI SUBMISSIONS ===============
window.syncStudentsFromSubmissions = async function() {
    return await fixStudentDataFromSubmissions();
};

// =============== TAMBAHKAN EVENT LISTENER UNTUK SYNC ===============
// Fungsi ini bisa dipanggil dari console atau tombol di dashboard
window.syncAllStudents = async function() {
    console.log('🔄 Memulai sinkronisasi semua siswa...');
    const result = await fixStudentDataFromSubmissions();
    console.log('Hasil sinkronisasi:', result);
    
    // Refresh dashboard jika sedang di halaman guru
    if (state.currentView === 'teacher' && typeof loadDashboardContent === 'function') {
        await loadDashboardContent();
    }
    
    return result;
};