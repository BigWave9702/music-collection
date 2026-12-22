/** Password policy for account creation and the password reset preview. */
export function passwordPolicyError(password: string): string | undefined {
  if (!password) return 'Vui lòng nhập mật khẩu.';
  if (/\s/u.test(password)) return 'Mật khẩu không được chứa khoảng trắng.';
  const length = Array.from(password).length;
  if (length < 8 || length > 15) return 'Mật khẩu phải có từ 8 đến 15 ký tự.';
  if (
    !/[0-9]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[\p{P}\p{S}]/u.test(password)
  )
    return 'Mật khẩu phải gồm chữ thường, chữ in hoa, số và ký tự đặc biệt.';
  return undefined;
}
