# chat-main/Chat/agent/agent_api_hr_erp.py
import os
import requests
from typing import List, Optional
from agents import Agent, Runner, function_tool
from dotenv import load_dotenv

load_dotenv()

# ==== 🔐 Đăng nhập để lấy Token từ hệ thống ERP ====
def get_access_token() -> Optional[str]:
    LOGIN_URL = "https://identity-api-stg1.meditech.vn/vi/api/v1.0/User/login"
    login_payload = {
        "emailOrPhone": "admin",
        "password": "123456Aa!",
        "maNoiDangKy": "",
        "firebaseToken": "",
        "isMobile": True,
        "latitude": "",
        "longitude": "",
        "fromErp": True
    }
    headers = {"Content-Type": "application/json", "Accept": "*/*"}

    try:
        response = requests.post(LOGIN_URL, json=login_payload, headers=headers)
        response.raise_for_status()
        token = response.json()["data"]["tokenData"]["token"]
        return token
    except Exception as e:
        print(f"❌ Lỗi đăng nhập: {e}")
        return None

# ==== 📥 Tool lấy danh sách nhân viên có thể tìm kiếm ====



#DDAONJ NÀY DONE CUOIS CÙNG RÕ RÀNG ÍT RƯỜM RA DEBUG 
@function_tool
def get_employee_info(searchText: str) -> str:
    print(f"\n[🧠 AI DECISION] 🟢 AI quyết định dùng tool 'Tìm Thông Tin Nhân Viên' (get_employee_info)")
    print(f"   ➤ Tham số đầu vào: '{searchText}'")
    token = get_access_token()
    if not token:
        print("   ➤ ❌ Lỗi: Không lấy được Token")
        return "Không thể truy cập hệ thống để lấy thông tin nhân viên."

    EMPLOYEE_URL = "https://hrm-api-stg1.meditech.vn/vi/api/v1.0/Employee/search-employees"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Accept": "*/*"
    }
    payload = {"searchText": searchText.strip(), "isSearchModal": True}

    try:
        res = requests.post(EMPLOYEE_URL, headers=headers, json=payload)
        res.raise_for_status()
        employees = res.json().get("data", [])
        print(f"   ➤ ✅ Tool thực thi thành công. Tìm thấy {len(employees)} kết quả.")
    except Exception as e:
        print(f"   ➤ ❌ Tool lỗi: {e}")
        return "Có lỗi xảy ra khi thực hiện truy vấn."

    if not employees:
        return f"Không tìm thấy thông tin nhân viên với từ khóa: {searchText}"

    results = []
    for emp in employees:
        results.append(
            f"""👤 **{emp.get('fullName')}** ({emp.get('code')})
📧 Email: {emp.get('email')}
📱 SĐT: {emp.get('phone')}
🏢 Phòng ban: {emp.get('departmentName')}
📌 Vị trí: {emp.get('jobTitleName')} ({emp.get('jobPositionName')})
🏥 Đơn vị: {emp.get('branchName')}
📅 Ngày bắt đầu: {emp.get('workingStartDate')[:10] if emp.get('workingStartDate') else 'Không rõ'}"""
        )
    return "\n\n".join(results)

#################################################################################################################
#tool laasys hồ sơ cấp 2
# ==== 📥 Tool lấy dữ liệu HRRecord/hsc2 ===
@function_tool
def get_hr_record_hsc2(creator: str) -> str:
    """
    Trả về danh sách hồ sơ được tạo bởi người dùng cụ thể.
    """
    token = get_access_token()
    if not token:
        return "Không thể truy cập hệ thống để lấy dữ liệu HRRecord."

    api_url = "https://hrm-api-stg1.meditech.vn/vi/api/v1.0/HRRecord/hsc2/search"
    headers = {
        "Authorization": f"Bearer {token}",
        "accept": "*/*",
        "Content-Type": "application/json"
    }

    try:
        res = requests.post(api_url, headers=headers, json={})
        res.raise_for_status()
        records = res.json().get("data", [])

        filtered = [
            {
                "name": r["name"],
                "loaiHoSo": r["loaiHoSo"]
            }
            for r in records if r.get("createName") == creator
        ]

        if not filtered:
            return f"Không tìm thấy hồ sơ nào được tạo bởi người dùng '{creator}'."

        lines = [f"{item['name']} - {item['loaiHoSo']}" for item in filtered]
        result = f"Hồ sơ được tạo bởi '{creator}':\n" + "\n".join(lines)
        return result

    except Exception as e:
        print("❌ Lỗi khi gọi API:", e)
        return "Có lỗi xảy ra khi lấy dữ liệu HRRecord/hsc2."



# print(get_hr_record_hsc2("admin"))



#################################################################################################################

# ==== 📊 Tool đếm số lượng nhân viên ====
@function_tool
def get_total_employees() -> str:
    token = get_access_token()
    if not token:
        return "Không thể truy cập hệ thống để lấy số lượng nhân viên."

    EMPLOYEE_URL = "https://hrm-api-stg1.meditech.vn/vi/api/v1.0/Employee/search-employees"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Accept": "*/*"
    }
    payload = {"searchText": "", "isSearchModal": True}

    try:
        res = requests.post(EMPLOYEE_URL, headers=headers, json=payload)
        res.raise_for_status()
        employees: List[dict] = res.json().get("data", [])
        return f"Số lượng nhân viên hiện có là: {len(employees)} người."
    except Exception as e:
        return "Không thể lấy dữ liệu số lượng nhân viên."

# ==== 🤖 Tạo Agent ====
hr_assistant = Agent(
    name="HR Assistant",
    instructions="""
Bạn là một trợ lý nhân sự.

Người dùng sẽ hỏi bằng tiếng Việt tự nhiên, ví dụ:
- "Tìm nhân viên mã mdp000014"
- "Ai làm kế toán?"
- "Tìm thông tin Nguyễn Văn A"
- "Số lượng nhân viên trong phòng kế toán"

Khi có yêu cầu tìm nhân viên, **bạn phải trích từ khóa chính** (như mã, tên, chức danh...) và **truyền chính xác vào tool `get_employee_info(searchText)`**.

Khi hỏi tổng số nhân sự, hãy dùng `get_total_employees()`.

Chỉ sử dụng tool để trả lời. Không bịa thêm nếu không có dữ liệu.
""",
    tools=[get_employee_info, get_total_employees],
)


runner = Runner()












