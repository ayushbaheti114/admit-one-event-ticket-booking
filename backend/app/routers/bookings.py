from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db
from app.models import User
from app.schemas import BookingOut
from app.services.booking_service import BookingService

router = APIRouter(prefix="/api/bookings", tags=["bookings"], dependencies=[Depends(get_current_user)])


@router.get("/me", response_model=list[BookingOut])
def my_bookings(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """The logged-in user's bookings, newest first."""
    return BookingService(db).list_for_user(user)


@router.post("/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return BookingService(db).cancel(user, booking_id)
