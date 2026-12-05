    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token: result.token,
      user: result.user,
      data: {
        token: result.token,
        user: result.user
      }
    });