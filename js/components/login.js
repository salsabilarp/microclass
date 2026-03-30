// =============== LOGIN RENDER ===============

// Di awal setiap file component, pastikan fungsi didefinisikan secara global
window.renderTeacherDashboard = renderTeacherDashboard;
window.renderStudentDashboard = renderStudentDashboard;
//window.renderTestManager = renderTestManager;
window.renderMateriManager = renderMateriManager;
window.renderRekapNilai = renderRekapNilai;
window.renderStudentMateri = renderStudentMateri;
window.renderStudentNilai = renderStudentNilai;
window.renderLogin = renderLogin;
window.exportPretestToExcel = exportPretestToExcel;
window.exportPosttestToExcel = exportPosttestToExcel;

function renderLogin() {
    return `
        <div class="min-h-full flex items-center justify-center p-4 gradient-bg">
            <div class="w-full max-w-md">
                <div class="text-center mb-8">
                    <div class="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-lg mb-4">
                        <svg class="w-12 h-12 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                            <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#1f1f1f"><path d="M400-400h160v-80H400v80Zm0-120h320v-80H400v80Zm0-120h320v-80H400v80Zm-80 400q-33 0-56.5-23.5T240-320v-480q0-33 23.5-56.5T320-880h480q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H320Zm0-80h480v-480H320v480ZM160-80q-33 0-56.5-23.5T80-160v-560h80v560h560v80H160Zm160-720v480-480Z"/></svg>
                        </svg>
                    </div>
                    <h1 class="text-3xl font-bold text-white">${CONFIG.app_title}</h1>
                    <p class="text-white/80 mt-2">Sistem Pembelajaran Interaktif</p>
                </div>
                
                <div class="bg-white rounded-2xl card-shadow p-6">
                    <div class="flex mb-6 bg-gray-100 rounded-xl p-1">
                        <button id="tabGuru" class="flex-1 py-3 px-4 rounded-lg font-semibold transition-all bg-white shadow text-purple-600">👨‍🏫 Guru</button>
                        <button id="tabSiswa" class="flex-1 py-3 px-4 rounded-lg font-semibold transition-all text-gray-500">👨‍🎓 Siswa</button>
                    </div>
                    
                    <div id="formGuru">
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Nama Guru</label>
                                <input type="text" id="guruNama" class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500" placeholder="Masukkan nama Anda">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Kode Akses</label>
                                <input type="password" id="guruKode" class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500" placeholder="Masukkan kode rahasia">
                            </div>
                            <button id="loginGuru" class="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all">Masuk sebagai Guru</button>
                        </div>
                    </div>
                    
                    <div id="formSiswa" class="hidden">
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap</label>
                                <input type="text" id="siswaNama" class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500" placeholder="Masukkan nama lengkap">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
                                <select id="siswaKelas" class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500">
                                    <option value="">Pilih Kelas</option>
                                    <option value="X">Kelas X</option>
                                    <option value="XI">Kelas XI</option>
                                    <option value="XII">Kelas XII</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Nama Sekolah</label>
                                <input type="text" id="siswaSekolah" class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500" placeholder="Masukkan nama sekolah">
                            </div>
                            <button id="loginSiswa" class="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all">Masuk sebagai Siswa</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}
