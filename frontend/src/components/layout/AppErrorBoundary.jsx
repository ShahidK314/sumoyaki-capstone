import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Sengaja tidak mencetak detail teknis atau PII ke UI/console produksi.
  }

  handleReset = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined' && window.location) {
      window.location.assign('/');
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF4EA] text-[#2B1A10] flex items-center justify-center p-4">
          <div
            role="alert"
            className="max-w-md w-full rounded-2xl bg-white border border-[#E7B4AE] p-6 sm:p-8 shadow-sm text-center space-y-4"
          >
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#FDE7E4] text-[#B42318] inline-flex items-center justify-center">
              <Icon name="alert" size={24} />
            </div>
            <div className="space-y-2">
              <h1 className="font-heading text-[20px] sm:text-[22px] font-semibold text-[#2B1A10]">
                Terjadi kendala saat memuat halaman
              </h1>
              <p className="text-[14px] leading-relaxed text-[#6F5A4A]">
                Maaf, tampilan mengalami gangguan sementara. Silakan muat ulang atau kembali ke beranda aplikasi.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#AE3024] text-white text-[14px] font-bold hover:bg-[#8F241A] transition-colors cursor-pointer"
            >
              <Icon name="home" size={18} />
              <span>Kembali ke Beranda</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
