class AppException(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail
        # מעביר את הודעת השגיאה למחלקת האב (Exception) לצורך לוגים ותצוגה סטנדרטית
        super().__init__(detail)