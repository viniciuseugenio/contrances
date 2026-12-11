from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import finances

app = FastAPI()

origins = [
    "http://localhost:8080",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(finances.router)
