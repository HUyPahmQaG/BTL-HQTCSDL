'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Tải dữ liệu bất đồng bộ, trả { duLieu, dangTai, loi, taiLai }.
 * hamTai được gọi lại mỗi khi phuThuoc đổi.
 */
export function useTaiDuLieu(hamTai, phuThuoc = []) {
  const [duLieu, setDuLieu] = useState(null);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState(null);
  const lanGoi = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tai = useCallback(hamTai, phuThuoc);

  const taiLai = useCallback(async () => {
    const lan = ++lanGoi.current;
    setDangTai(true);
    setLoi(null);
    try {
      const kq = await tai();
      if (lan === lanGoi.current) setDuLieu(kq);
    } catch (e) {
      if (lan === lanGoi.current) setLoi(e.message || 'Có lỗi xảy ra');
    } finally {
      if (lan === lanGoi.current) setDangTai(false);
    }
  }, [tai]);

  useEffect(() => {
    taiLai();
  }, [taiLai]);

  return { duLieu, dangTai, loi, taiLai, setDuLieu };
}
