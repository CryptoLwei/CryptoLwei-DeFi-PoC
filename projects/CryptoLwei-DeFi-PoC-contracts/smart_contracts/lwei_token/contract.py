# pyright: reportMissingModuleSource=false
from algopy import ARC4Contract, arc4
from algopy.arc4 import abimethod


class LweiToken(ARC4Contract):

    def __init__(self) -> None:
        self.admin = arc4.Address()

    @abimethod
    def setup(self) -> arc4.String:
        """Initialize the contract"""
        return arc4.String("Lwei Token Contract Initialized")

    @abimethod
    def get_reward_amount(self, lesson_id: arc4.UInt64) -> arc4.UInt64:
        """Get reward amount for a specific lesson"""
        if lesson_id.native <= 2:
            return arc4.UInt64(25)  # Beginner lessons: 25 Lwei
        elif lesson_id.native <= 4:
            return arc4.UInt64(40)  # Intermediate lessons: 40 Lwei
        else:
            return arc4.UInt64(75)  # Advanced lessons: 75 Lwei

    @abimethod
    def validate_lesson_completion(
        self, student: arc4.Address, lesson_id: arc4.UInt64
    ) -> arc4.Bool:
        """Validate if student can complete this lesson"""
        # For PoC, always return true
        return arc4.Bool(True)
