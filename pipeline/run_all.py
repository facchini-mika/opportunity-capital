"""Regenerate all dashboard data: python run_all.py"""
import simulate
import returns
import fading

if __name__ == "__main__":
    simulate.main()
    returns.main()
    fading.main()
