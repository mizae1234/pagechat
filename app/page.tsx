import Link from 'next/link';
import Image from 'next/image';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function HomePage() {
    const session = await getSession();

    if (session) {
        redirect('/dashboard');
    }

    return (
        <div className="min-h-screen bg-white overflow-hidden">
            {/* Header */}
            <header className="absolute top-0 left-0 right-0 z-50">
                <nav className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <span className="font-bold text-xl text-gray-900">Page<span className="text-blue-500">Chat</span></span>
                    </div>

                    <div className="hidden md:flex items-center gap-8">
                        <a href="#features" className="text-gray-600 hover:text-gray-900 font-medium">ฟีเจอร์</a>
                        <a href="/pricing" className="text-gray-600 hover:text-gray-900 font-medium">ราคา</a>
                        <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">ช่วยเหลือ</a>
                        <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">Blog</a>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link href="/login" className="text-gray-700 hover:text-gray-900 font-medium">
                            เข้าสู่ระบบ
                        </Link>
                        <Link
                            href="/login"
                            className="px-6 py-2.5 bg-gradient-to-r from-green-400 to-green-500 text-white rounded-lg font-semibold hover:from-green-500 hover:to-green-600 shadow-lg shadow-green-500/30 transition-all"
                        >
                            สมัครใช้งาน
                        </Link>
                    </div>
                </nav>
            </header>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left Content */}
                        <div className="text-center lg:text-left">
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                                รวมทุกแชท
                                <br />
                                <span className="text-green-500">ไว้ที่เดียว</span>
                            </h1>

                            <p className="mt-6 text-lg sm:text-xl text-gray-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                                ระบบเดียวขายได้ทั้ง <span className="text-blue-600 font-semibold">FACEBOOK</span>,
                                <span className="text-green-600 font-semibold"> LINE OFFICIAL ACCOUNT</span>,
                                <span className="text-pink-600 font-semibold"> INSTAGRAM</span> และเว็บไซต์ขายของออนไลน์
                            </p>

                            <p className="mt-4 text-gray-500">
                                สร้างเว็บไซต์ขายของออนไลน์ง่าย ๆ พร้อมระบบจัดการออเดอร์ แยกสถานะบิล ให้คุณขายของออนไลน์ได้ง่ายยิ่งขึ้น
                            </p>

                            <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                                <Link
                                    href="/login"
                                    className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-green-400 to-green-500 text-white rounded-xl font-bold text-lg hover:from-green-500 hover:to-green-600 shadow-xl shadow-green-500/30 transition-all transform hover:-translate-y-1"
                                >
                                    เริ่มต้นใช้งานฟรี
                                </Link>
                                <a
                                    href="#demo"
                                    className="w-full sm:w-auto px-8 py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-bold text-lg hover:border-gray-300 hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                                >
                                    <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                    </svg>
                                    ดูวิดีโอตัวอย่าง
                                </a>
                            </div>
                        </div>

                        {/* Right - Hero Image with floating icons */}
                        <div className="relative">
                            {/* Main Dashboard Image */}
                            <div className="relative z-10">
                                <div className="bg-white rounded-3xl shadow-2xl p-3 border border-gray-100">
                                    {/* Browser Chrome */}
                                    <div className="flex items-center gap-2 px-2 py-2 border-b border-gray-100">
                                        <div className="flex gap-1.5">
                                            <div className="w-3 h-3 rounded-full bg-red-400" />
                                            <div className="w-3 h-3 rounded-full bg-yellow-400" />
                                            <div className="w-3 h-3 rounded-full bg-green-400" />
                                        </div>
                                    </div>
                                    {/* Dashboard Preview */}
                                    <div className="bg-gray-50 rounded-2xl overflow-hidden">
                                        <div className="flex h-[320px]">
                                            {/* Chat Sidebar */}
                                            <div className="w-48 bg-white border-r border-gray-100 p-3">
                                                <div className="text-xs text-gray-400 mb-2 font-medium">INBOX</div>
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                                                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">ส</div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-xs font-medium text-gray-900 truncate">สมชาย</div>
                                                            <div className="text-xs text-gray-400 truncate">สนใจสินค้าครับ</div>
                                                        </div>
                                                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                                                    </div>
                                                    <div className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg">
                                                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">น</div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-xs font-medium text-gray-900 truncate">นิด้า</div>
                                                            <div className="text-xs text-gray-400 truncate">ได้รับแล้วค่ะ</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg">
                                                        <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold">A</div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-xs font-medium text-gray-900 truncate">Amy</div>
                                                            <div className="text-xs text-gray-400 truncate">Size อะไรดี?</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Chat Area */}
                                            <div className="flex-1 flex flex-col bg-white">
                                                <div className="p-3 border-b border-gray-100 flex items-center gap-2">
                                                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">ส</div>
                                                    <span className="text-sm font-medium text-gray-900">สมชาย</span>
                                                    <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-xs rounded-full">FB</span>
                                                </div>
                                                <div className="flex-1 p-3 space-y-3">
                                                    <div className="flex justify-start">
                                                        <div className="bg-gray-100 rounded-2xl rounded-bl-none px-3 py-2 max-w-[200px]">
                                                            <p className="text-sm text-gray-800">สนใจสินค้าครับ ราคาเท่าไหร่?</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-end">
                                                        <div className="bg-blue-500 text-white rounded-2xl rounded-br-none px-3 py-2 max-w-[200px]">
                                                            <p className="text-sm">390 บาท รวมส่งครับ</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-start">
                                                        <div className="bg-gray-100 rounded-2xl rounded-bl-none px-3 py-2">
                                                            <p className="text-sm text-gray-800">โอนเลยครับ! 🎉</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="p-3 border-t border-gray-100">
                                                    <div className="flex items-center gap-2 bg-gray-50 rounded-full px-4 py-2">
                                                        <input type="text" placeholder="พิมพ์ข้อความ..." className="flex-1 bg-transparent text-sm outline-none" readOnly />
                                                        <button className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Icons */}
                            <div className="absolute -left-8 top-8 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 animate-float z-20">
                                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                                    <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                    </svg>
                                </div>
                                <span className="font-semibold text-gray-900 pr-2">Facebook</span>
                            </div>

                            <div className="absolute -right-4 top-20 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 animate-float-delayed z-20">
                                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                                    <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069z" />
                                    </svg>
                                </div>
                                <span className="font-semibold text-gray-900 pr-2">Instagram</span>
                            </div>

                            <div className="absolute left-12 -bottom-4 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3 animate-float z-20">
                                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                                    <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zM12 2.163c5.43 0 9.837 3.476 9.837 7.77 0 4.294-4.407 7.77-9.837 7.77-1.209 0-2.366-.187-3.445-.53-1.025.67-2.47 1.34-4.105 1.655.342-.836.593-1.78.717-2.764C3.35 14.556 2.163 12.5 2.163 9.933c0-4.294 4.407-7.77 9.837-7.77z" />
                                    </svg>
                                </div>
                                <span className="font-semibold text-gray-900 pr-2">LINE OA</span>
                            </div>

                            {/* Mobile Phone */}
                            <div className="absolute right-0 bottom-0 w-40 z-20 hidden lg:block">
                                <div className="bg-gray-900 rounded-3xl p-2 shadow-2xl">
                                    <div className="bg-white rounded-2xl overflow-hidden">
                                        <div className="h-48 p-3 space-y-2">
                                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                                <div className="w-6 h-6 bg-green-500 rounded-full" />
                                                <div className="flex-1">
                                                    <div className="h-2 bg-gray-200 rounded w-16" />
                                                    <div className="h-2 bg-gray-100 rounded w-12 mt-1" />
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
                                                <div className="w-6 h-6 bg-green-500 rounded-full" />
                                                <div className="flex-1">
                                                    <div className="h-2 bg-gray-200 rounded w-20" />
                                                    <div className="h-2 bg-gray-100 rounded w-14 mt-1" />
                                                </div>
                                                <div className="w-2 h-2 bg-green-500 rounded-full" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Background Decoration */}
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-green-50 to-transparent -z-10" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-30 -z-10" />
                <div className="absolute top-20 right-20 w-72 h-72 bg-green-100 rounded-full blur-3xl opacity-30 -z-10" />
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 px-6 lg:px-8 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">ทำไมต้องเลือก PageChat?</h2>
                        <p className="mt-4 text-xl text-gray-600">จัดการทุกช่องทางในที่เดียว ประหยัดเวลา เพิ่มยอดขาย</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-gradient-to-br from-blue-50 to-white rounded-3xl p-8 border border-blue-100">
                            <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">รวมทุกแชทไว้ที่เดียว</h3>
                            <p className="text-gray-600">
                                Facebook, LINE, Instagram ทุกช่องทางอยู่ในหน้าจอเดียว ไม่ต้องสลับแอปไปมา
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-green-50 to-white rounded-3xl p-8 border border-green-100">
                            <div className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-green-500/20">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">ตอบไวขึ้น 3 เท่า</h3>
                            <p className="text-gray-600">
                                ข้อความเข้ามาทันที แจ้งเตือนพร้อมกัน ไม่พลาดลูกค้าแม้แต่คนเดียว
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-white rounded-3xl p-8 border border-purple-100">
                            <div className="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-500/20">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">จัดการออเดอร์ครบ</h3>
                            <p className="text-gray-600">
                                สร้างบิล ติดตามสถานะ แยกสถานะการจัดส่ง ทุกอย่างครบในที่เดียว
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Channels Section */}
            <section className="py-20 px-6 lg:px-8 bg-gray-50">
                <div className="max-w-7xl mx-auto text-center">
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">เชื่อมต่อได้ง่าย กดปุ่มเดียว</h2>
                    <p className="text-xl text-gray-600 mb-12">รองรับทุกช่องทางยอดนิยมในประเทศไทย</p>

                    <div className="flex flex-wrap justify-center gap-6">
                        <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center gap-4 min-w-[200px]">
                            <div className="w-14 h-14 bg-blue-500 rounded-xl flex items-center justify-center">
                                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-gray-900">Facebook</p>
                                <p className="text-sm text-gray-500">Messenger & Comments</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center gap-4 min-w-[200px]">
                            <div className="w-14 h-14 bg-green-500 rounded-xl flex items-center justify-center">
                                <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755z" />
                                </svg>
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-gray-900">LINE</p>
                                <p className="text-sm text-gray-500">Official Account</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center gap-4 min-w-[200px]">
                            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069z" />
                                </svg>
                            </div>
                            <div className="text-left">
                                <p className="font-bold text-gray-900">Instagram</p>
                                <p className="text-sm text-gray-500">DM & Comments</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6 lg:px-8 bg-gradient-to-r from-green-400 to-green-500">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                        พร้อมเริ่มขายของออนไลน์แล้วหรือยัง?
                    </h2>
                    <p className="text-xl text-green-100 mb-8">
                        ทดลองใช้ฟรี 14 วัน ไม่ต้องผูกบัตรเครดิต
                    </p>
                    <Link
                        href="/login"
                        className="inline-block px-10 py-4 bg-white text-green-600 rounded-xl font-bold text-lg hover:shadow-2xl transition-all transform hover:-translate-y-1"
                    >
                        เริ่มต้นใช้งานฟรี →
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 lg:px-8 bg-gray-900">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <span className="font-bold text-xl text-white">Page<span className="text-green-400">Chat</span></span>
                        </div>

                        <div className="flex items-center gap-6 text-gray-400">
                            <a href="#" className="hover:text-white">ข้อกำหนดการใช้งาน</a>
                            <a href="#" className="hover:text-white">นโยบายความเป็นส่วนตัว</a>
                            <a href="#" className="hover:text-white">ติดต่อเรา</a>
                        </div>
                    </div>
                    <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-500">
                        © 2024 PageChat. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
