import os
from dotenv import load_dotenv
import psycopg2
from psycopg2.extras import RealDictCursor

load_dotenv()
if not os.getenv("DATABASE_URL"):
    raise ValueError("DATABASE_URL environment variable is not set.")
CONNECTION_STRING = os.getenv("DATABASE_URL")


def get_connection():
    return psycopg2.connect(CONNECTION_STRING, cursor_factory=RealDictCursor)
